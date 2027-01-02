/* OCHAGWU Calm PC tests — node tests/test_calm.js */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const C = require('../calm-core.js');
const Seasonal = require('../seasonal.js');
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok -', name); }

/* Definitions integrity: every item explained, HKCU only, settings link */
t('all promotions fully explained + HKCU-only + deep link', () => {
  assert.ok(C.PROMOTIONS.length >= 10);
  const ids = new Set();
  for (const p of C.PROMOTIONS) {
    assert.ok(!ids.has(p.id), 'dup id ' + p.id); ids.add(p.id);
    for (const k of ['title', 'what', 'risk', 'undo']) assert.ok(p[k] && p[k].length > 20, p.id + ' ' + k);
    assert.ok(p.regPath.startsWith('HKCU\\'), p.id + ' not HKCU');
    assert.ok(!/HKLM|SYSTEM|Services/.test(p.regPath), p.id + ' unsafe path');
    assert.ok(p.settingsUri.startsWith('ms-settings:'), p.id + ' settings uri');
    assert.ok(p.calmValue === 0 || p.calmValue === 1);
  }
});
t('no unsafe claims in core copy', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'calm-core.js'), 'utf8') +
              fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const bad of ['disable Windows Update', 'kill telemetry', 'remove Copilot entirely',
                     'permanently delete', 'admin required'])
    assert.ok(!src.toLowerCase().includes(bad.toLowerCase()), 'unsafe claim: ' + bad);
});
t('premium price is Isaac $0.99 tier, no fake buy in free build', () => {
  assert.strictEqual(C.PREMIUM_PRICE_USD, 0.99);
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('priceUsd:0.99'));
  assert.ok(html.includes('Premium is coming soon'));
  assert.ok(html.includes('no charge today'));
  assert.ok(html.includes('mgUnits:{}')); /* no ads in v1 free */
  assert.ok(!html.includes('separatePremium:true')); /* free build not unlocked */
});
t('promotionState: absent=default, calm, on, unknown', () => {
  const p = C.PROMOTIONS[0];
  assert.strictEqual(C.promotionState(p, null), 'on');
  assert.strictEqual(C.promotionState(p, undefined), 'on');
  assert.strictEqual(C.promotionState(p, 0), 'calm');
  assert.strictEqual(C.promotionState(p, 1), 'on');
  assert.strictEqual(C.promotionState(p, 7), 'unknown');
});
t('formatBytes', () => {
  assert.strictEqual(C.formatBytes(0), '0 B');
  assert.strictEqual(C.formatBytes(512), '512 B');
  assert.strictEqual(C.formatBytes(1536), '1.50 KB');
  assert.strictEqual(C.formatBytes(5 * 1024 ** 3), '5.00 GB');
  assert.strictEqual(C.formatBytes(null), '—');
  assert.strictEqual(C.formatBytes(-1), '—');
});
t('audit scoring + traffic lights, unknowns skipped', () => {
  const a = C.audit({ promotionsOn: 0, promotionsTotal: 11, startupCount: 3, diskFreePct: 40 });
  assert.strictEqual(a.overall, 100); assert.strictEqual(a.light, 'green');
  const b = C.audit({ promotionsOn: 11, promotionsTotal: 11, startupCount: 40, diskFreePct: 2 });
  assert.ok(b.overall < 20); assert.strictEqual(b.light, 'red');
  const c = C.audit({});
  assert.strictEqual(c.overall, null); assert.strictEqual(c.sections.length, 0);
  assert.strictEqual(C.trafficLight(75), 'green');
  assert.strictEqual(C.trafficLight(45), 'amber');
  assert.strictEqual(C.trafficLight(44), 'red');
});
t('aggregateFiles: nested folders, totals, pct', () => {
  const files = [
    { path: 'Videos/a.mp4', name: 'a.mp4', size: 900 },
    { path: 'Videos/sub/b.mp4', name: 'b.mp4', size: 100 },
    { path: 'Docs\\c.pdf', name: 'c.pdf', size: 500 },
    { path: 'loose.txt', name: 'loose.txt', size: 50 }];
  const agg = C.aggregateFiles(files, 15);
  assert.strictEqual(agg.totalBytes, 1550);
  assert.strictEqual(agg.fileCount, 4);
  assert.strictEqual(agg.topFolders[0].name, 'Videos');
  assert.strictEqual(agg.topFolders[0].size, 1000);
  assert.ok(Math.abs(agg.topFolders[0].pct - 64.5) < 0.1);
  assert.strictEqual(agg.topFiles[0].name, 'a.mp4');
  assert.strictEqual(C.aggregateFiles([], 5).totalBytes, 0);
});
t('searchNames: prefix before substring, case-insensitive, fast', () => {
  const idx = [];
  for (let i = 0; i < 50000; i++) idx.push({ name: 'file' + i + '.txt', path: 'x', size: 1 });
  idx.push({ name: 'invoice-2026.pdf', path: 'Docs', size: 9 });
  idx.push({ name: 'my-invoice-copy.pdf', path: 'Docs', size: 9 });
  const t0 = Date.now();
  const hits = C.searchNames(idx, 'INVOICE', 100);
  const ms = Date.now() - t0;
  assert.strictEqual(hits[0].name, 'invoice-2026.pdf');
  assert.strictEqual(hits[1].name, 'my-invoice-copy.pdf');
  assert.ok(ms < 1000, 'search too slow: ' + ms + 'ms');
  assert.deepStrictEqual(C.searchNames(idx, '  '), []);
});
t('startupImpact labels', () => {
  assert.strictEqual(C.startupImpact('Spotify', 'Spotify.exe').level, 'High');
  assert.strictEqual(C.startupImpact('Realtek Audio', 'x').level, 'Low');
  assert.strictEqual(C.startupImpact('SecurityHealth', 'x').level, 'Low');
  assert.strictEqual(C.startupImpact('MysteryApp', 'm.exe').level, 'Medium');
});
t('undoPreview accuracy: calm=no change, absent=remove-value undo', () => {
  const rows = C.undoPreview({ 'copilot-button': 0, 'widgets': 1 });
  const cop = rows.find(r => r.id === 'copilot-button');
  assert.strictEqual(cop.currentState, 'calm');
  assert.ok(cop.change.includes('No change needed'));
  const wid = rows.find(r => r.id === 'widgets');
  assert.ok(wid.change.includes('TaskbarDa') && wid.change.includes('to 0'));
  assert.ok(wid.undo.includes('back to 1'));
  const absent = rows.find(r => r.id === 'advertising-id');
  assert.ok(absent.undo.includes('Remove the Enabled value'));
  assert.strictEqual(rows.length, C.PROMOTIONS.length);
});
t('profiles reference real ids, calm=all', () => {
  for (const k of Object.keys(C.PROFILES))
    for (const id of C.PROFILES[k].ids) assert.ok(C.promotionById(id), k + ' ' + id);
  assert.strictEqual(C.PROFILES.calm.ids.length, C.PROMOTIONS.length);
});
t('duplicateCandidates + largeOldFiles', () => {
  const now = Date.now();
  const files = [
    { name: 'photo.jpg', path: 'a/photo.jpg', size: 1000, modified: now },
    { name: 'photo (1).jpg', path: 'b/photo (1).jpg', size: 1000, modified: now },
    { name: 'unique.jpg', path: 'a/unique.jpg', size: 1000, modified: now },
    { name: 'old.iso', path: 'a/old.iso', size: 500 * 1024 * 1024, modified: now - 400 * 86400000 },
    { name: 'new.iso', path: 'a/new.iso', size: 500 * 1024 * 1024, modified: now }];
  const dups = C.duplicateCandidates(files);
  assert.strictEqual(dups.length, 1);
  assert.strictEqual(dups[0].wastedBytes, 1000);
  const old = C.largeOldFiles(files, now);
  assert.strictEqual(old.length, 1); assert.strictEqual(old[0].name, 'old.iso');
});
t('themeForHour incl. overnight wrap', () => {
  assert.strictEqual(C.themeForHour(8, 7, 19), 'light');
  assert.strictEqual(C.themeForHour(20, 7, 19), 'dark');
  assert.strictEqual(C.themeForHour(6, 7, 19), 'dark');
  assert.strictEqual(C.themeForHour(23, 19, 7), 'light');
  assert.strictEqual(C.themeForHour(12, 19, 7), 'dark');
});
t('exportReport honest + complete', () => {
  const r = C.exportReport({ generatedAt: '2026-12-24T16:00:00Z',
    audit: C.audit({ promotionsOn: 2, promotionsTotal: 11 }),
    promotions: C.undoPreview({}), undoLog: [] });
  assert.ok(r.includes('Isaac Ochagwu Ijachi'));
  assert.ok(r.includes('Calm score'));
  assert.ok(r.includes('never needs admin'));
});
t('seasonal: Christmas 1-27 Dec, auto-off 28 Dec', () => {
  assert.strictEqual(Seasonal.isChristmasSeason(new Date(2026, 11, 1)), true);
  assert.strictEqual(Seasonal.isChristmasSeason(new Date(2026, 11, 24)), true);
  assert.strictEqual(Seasonal.isChristmasSeason(new Date(2026, 11, 27)), true);
  assert.strictEqual(Seasonal.isChristmasSeason(new Date(2026, 11, 28)), false);
  assert.strictEqual(Seasonal.isChristmasSeason(new Date(2026, 10, 30)), false);
  assert.strictEqual(Seasonal.isChristmasSeason(new Date(2027, 0, 1)), false);
});
t('index.html: F11/Esc, responsive viewport, sample labelled', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes("e.key==='F11'") && html.includes("e.key==='Escape'"));
  assert.ok(html.includes('width=device-width'));
  assert.ok(html.includes('Sample data'));
  assert.ok(html.includes('Restore all'));
  assert.ok(html.includes('Recycle Bin'));
});
t('audit/formatBytes survive junk facts (25 Dec)', () => {
  assert.strictEqual(C.formatBytes(Infinity), '—');
  assert.strictEqual(C.trafficLight(NaN), 'unknown');
  const a = C.audit({ promotionsOn: 99, promotionsTotal: 11, startupCount: -3, diskFreePct: 250 });
  assert.ok(a.sections.every(x => x.score >= 0 && x.score <= 100));
  assert.strictEqual(a.sections[0].score, 0);
  assert.strictEqual(a.sections[2].score, 100);
  assert.strictEqual(C.audit({ startupCount: NaN, diskFreePct: Infinity }).sections.length, 0);
});
t('aggregateFiles survives corrupt scan entries (26 Dec)', () => {
  const agg = C.aggregateFiles([
    { path: 'Docs/a.txt', size: 100 },
    { path: 'Docs/b.txt', size: -50 },
    { path: 'Pics/c.jpg', size: NaN },
    null
  ], 5);
  assert.strictEqual(agg.totalBytes, 100);
  assert.strictEqual(agg.fileCount, 4);
  assert.ok(agg.topFolders.every(f => f.pct >= 0 && f.pct <= 100));
  assert.strictEqual(agg.topFolders[0].name, 'Docs');
  assert.strictEqual(agg.topFolders[0].pct, 100);
});
t('prototype-pollution + input caps (1 Jan 2027)', () => {
  const agg = C.aggregateFiles([{ path: '__proto__/evil.txt', size: 10 }, { path: 'Docs/a.txt', size: 5 }], 5);
  assert.strictEqual({}.size, undefined, 'Object.prototype not polluted by __proto__ folder');
  assert.strictEqual(agg.topFolders[0].name, '__proto__');
  assert.deepStrictEqual(C.searchNames([{ name: 'a.txt' }, null], 'x'.repeat(201)), []);
  assert.strictEqual(C.searchNames([null, { name: 'invoice.pdf' }], 'invoice')[0].name, 'invoice.pdf');
  assert.strictEqual(C.duplicateCandidates([null, { name: '__proto__', size: 7 }, { name: '__proto__', size: 7 }]).length, 1);
  assert.strictEqual({}.wastedBytes, undefined);
});
t('largeOldFiles survives corrupt scan rows (2 Jan 2027)', () => {
  const now = Date.now(), old = now - 400 * 86400000;
  const files = [null, { name: 'a.bin', size: 200 * 1024 * 1024, modified: old },
    { name: 'b.bin', size: NaN, modified: old },
    { name: 'c.bin', size: 300 * 1024 * 1024, modified: 'junk' },
    { name: 'd.bin', size: 150 * 1024 * 1024, modified: old }];
  const out = C.largeOldFiles(files, now);
  assert.deepStrictEqual(out.map(f => f.name), ['a.bin', 'd.bin']);
});
console.log('\n' + n + ' tests passed');
