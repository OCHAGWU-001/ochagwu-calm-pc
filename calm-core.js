/* OCHAGWU Calm PC — core logic (pure, testable in Node + browser).
   By Isaac Ochagwu Ijachi. Safe lane only: supported per-user (HKCU)
   settings and Settings deep-links, user-consented, reversible, undo log.
   No admin, no shell hooks, no disabling updates/security, no removing
   system components, no telemetry-kill claims. */
(function (global) {
  'use strict';

  var PREMIUM_PRICE_USD = 0.99; /* Isaac standing tier (24 Dec 2026) */

  /* Every promotion/declutter item Calm PC can check (free) and, in
     Premium, fix one-click. calmValue = the HKCU value that means
     "calm" (promotion off). defaultOn = Windows default when the value
     is absent. All keys are per-user; none needs admin. */
  var PROMOTIONS = [
    { id: 'copilot-button', title: 'Copilot button on the taskbar',
      what: 'Shows the Copilot AI button on your Windows 11 taskbar.',
      risk: 'Low. Hiding the button does not remove Copilot or affect any app; you can still open Copilot from Start if you want it.',
      undo: 'Turn it back on in Settings > Personalization > Taskbar, or use Restore all in Calm PC Premium.',
      settingsUri: 'ms-settings:taskbar',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
      regName: 'ShowCopilotButton', calmValue: 0, defaultOn: true },
    { id: 'widgets', title: 'Widgets / news feed on the taskbar',
      what: 'Shows weather and a news feed panel (Widgets) on the taskbar; it can use memory and network in the background.',
      risk: 'Low. Hiding it only removes the taskbar entry; weather and news apps still work when you open them yourself.',
      undo: 'Turn Widgets back on in Settings > Personalization > Taskbar, or Restore all.',
      settingsUri: 'ms-settings:taskbar',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
      regName: 'TaskbarDa', calmValue: 0, defaultOn: true },
    { id: 'search-highlights', title: 'Search highlights (daily pictures & trends)',
      what: 'Decorates the Search box with daily images and trending searches from the web.',
      risk: 'Low. Search itself keeps working for your files and apps; only the decorations and trend suggestions go away.',
      undo: 'Turn highlights back on in Settings > Privacy & security > Search permissions, or Restore all.',
      settingsUri: 'ms-settings:search-permissions',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\SearchSettings',
      regName: 'IsDynamicSearchBoxEnabled', calmValue: 0, defaultOn: true },
    { id: 'start-recommendations', title: 'Start menu recommendations',
      what: 'Shows recommended files and suggested apps in the Start menu, based on your recent activity.',
      risk: 'Low. Your pinned apps stay exactly as they are; only the recommended section stops suggesting things.',
      undo: 'Turn recommendations back on in Settings > Personalization > Start, or Restore all.',
      settingsUri: 'ms-settings:personalization-start',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
      regName: 'Start_IrisRecommendations', calmValue: 0, defaultOn: true },
    { id: 'settings-suggestions', title: 'Suggested content in Settings',
      what: 'Shows tips, suggestions and promotional content inside the Settings app.',
      risk: 'Low. Every Settings page still works; you just stop seeing suggested content in it.',
      undo: 'Turn suggested content back on in Settings > Privacy & security > General, or Restore all.',
      settingsUri: 'ms-settings:privacy-general',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
      regName: 'SubscribedContent-338393Enabled', calmValue: 0, defaultOn: true },
    { id: 'lockscreen-tips', title: 'Lock screen tips & fun facts',
      what: 'Shows tips, fun facts and suggestions on your lock screen.',
      risk: 'Low. Your lock screen picture and sign-in are unchanged.',
      undo: 'Turn tips back on in Settings > Personalization > Lock screen, or Restore all.',
      settingsUri: 'ms-settings:lockscreen',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
      regName: 'SubscribedContent-338387Enabled', calmValue: 0, defaultOn: true },
    { id: 'explorer-sync-ads', title: 'File Explorer sync-provider notifications',
      what: 'Shows promotional notifications inside File Explorer, such as OneDrive storage suggestions.',
      risk: 'Low. Your files and OneDrive sync itself are not touched; only the promotional notifications stop.',
      undo: 'Turn notifications back on in File Explorer > Options > View, or Restore all.',
      settingsUri: 'ms-settings:privacy',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
      regName: 'ShowSyncProviderNotifications', calmValue: 0, defaultOn: true },
    { id: 'advertising-id', title: 'Advertising ID for personalised ads',
      what: 'Lets apps use an advertising ID to show you more personalised ads.',
      risk: 'Low. You may still see ads in apps, just less personalised ones. No app stops working.',
      undo: 'Turn it back on in Settings > Privacy & security > General, or Restore all.',
      settingsUri: 'ms-settings:privacy-general',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo',
      regName: 'Enabled', calmValue: 0, defaultOn: true },
    { id: 'tailored-experiences', title: 'Tailored experiences (tips based on diagnostics)',
      what: 'Uses diagnostic data to show tailored tips, ads and recommendations.',
      risk: 'Low. This does not change what diagnostic data Windows itself is set to send; it only stops the tailored tips and ads.',
      undo: 'Turn it back on in Settings > Privacy & security > Diagnostics & feedback, or Restore all.',
      settingsUri: 'ms-settings:privacy-feedback',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Privacy',
      regName: 'TailoredExperiencesWithDiagnosticDataEnabled', calmValue: 0, defaultOn: true },
    { id: 'app-launch-tracking', title: 'App launch tracking for Start suggestions',
      what: 'Tracks which apps you launch so Windows can suggest apps in Start and Search.',
      risk: 'Low. Apps launch exactly as before; Windows just stops learning from launches for suggestions.',
      undo: 'Turn it back on in Settings > Privacy & security > General, or Restore all.',
      settingsUri: 'ms-settings:privacy-general',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
      regName: 'Start_TrackProgs', calmValue: 0, defaultOn: true },
    { id: 'silent-installed-apps', title: 'Suggested apps silently installed',
      what: 'Allows Windows to silently install suggested/promoted apps in the background.',
      risk: 'Low. Apps you already have are untouched; Windows simply stops adding suggested ones by itself.',
      undo: 'Turn it back on in Settings > Personalization > Start, or Restore all.',
      settingsUri: 'ms-settings:personalization-start',
      regPath: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
      regName: 'SilentInstalledAppsEnabled', calmValue: 0, defaultOn: true }
  ];

  /* Premium profiles: sets of promotion ids to calm in one tap. */
  var PROFILES = {
    calm: { title: 'Calm', blurb: 'Every promotion and suggestion above, calmed.',
      ids: PROMOTIONS.map(function (p) { return p.id; }) },
    focus: { title: 'Focus', blurb: 'The noisy surfaces: Widgets feed, Search highlights, Start recommendations, lock-screen tips.',
      ids: ['widgets', 'search-highlights', 'start-recommendations', 'lockscreen-tips', 'settings-suggestions'] },
    gaming: { title: 'Gaming', blurb: 'Background noise off: Widgets, Copilot button, suggested apps, tailored experiences.',
      ids: ['widgets', 'copilot-button', 'silent-installed-apps', 'tailored-experiences', 'explorer-sync-ads'] }
  };

  function promotionById(id) {
    for (var i = 0; i < PROMOTIONS.length; i++) if (PROMOTIONS[i].id === id) return PROMOTIONS[i];
    return null;
  }

  /* value: number read from registry, or null/undefined when absent.
     Returns 'calm' | 'on' | 'unknown' (value present but not 0/1). */
  function promotionState(item, value) {
    if (value === null || value === undefined) return item.defaultOn ? 'on' : 'calm';
    if (Number(value) === item.calmValue) return 'calm';
    if (Number(value) === 1 - item.calmValue) return 'on';
    return 'unknown';
  }

  function formatBytes(bytes) {
    if (bytes === null || bytes === undefined || isNaN(bytes)) return '—';
    var n = Number(bytes);
    if (!isFinite(n) || n < 0) return '—';
    if (n < 1024) return n + ' B';
    var units = ['KB', 'MB', 'GB', 'TB', 'PB'];
    var v = n / 1024, i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + units[i];
  }

  function trafficLight(score) { /* 0..100, higher = calmer */
    if (score === null || score === undefined || !isFinite(Number(score))) return 'unknown';
    if (score >= 75) return 'green';
    if (score >= 45) return 'amber';
    return 'red';
  }

  /* Audit from whatever facts are known; unknown facts are skipped,
     never guessed. facts: {promotionsOn, promotionsTotal, startupCount,
     diskFreePct} — any may be null. Returns sections + overall. */
  function audit(facts) {
    facts = facts || {};
    var sections = [];
    if (facts.promotionsTotal && isFinite(Number(facts.promotionsTotal)) && facts.promotionsTotal > 0) {
      facts.promotionsTotal = Math.floor(facts.promotionsTotal);
      facts.promotionsOn = Math.min(facts.promotionsTotal,
        Math.max(0, Math.floor(Number(facts.promotionsOn) || 0)));
      var calm = facts.promotionsTotal - facts.promotionsOn;
      var s1 = Math.round(100 * calm / facts.promotionsTotal);
      sections.push({ id: 'promotions', title: 'Promotions & suggestions', score: s1,
        light: trafficLight(s1),
        detail: calm + ' of ' + facts.promotionsTotal + ' promotion settings are calm' +
          (facts.promotionsOn ? '; ' + facts.promotionsOn + ' still on.' : '.') });
    }
    if (facts.startupCount !== null && facts.startupCount !== undefined && isFinite(Number(facts.startupCount))) {
      var c = Math.max(0, Math.floor(Number(facts.startupCount) || 0));
      var s2 = c <= 5 ? 100 : c <= 10 ? 80 : c <= 18 ? 55 : c <= 28 ? 35 : 15;
      sections.push({ id: 'startup', title: 'Startup load', score: s2, light: trafficLight(s2),
        detail: c + ' app' + (c === 1 ? '' : 's') + ' start with Windows' +
          (c > 10 ? ' — trimming the heaviest can make sign-in feel faster.' : '.') });
    }
    if (facts.diskFreePct !== null && facts.diskFreePct !== undefined && isFinite(Number(facts.diskFreePct))) {
      var f = Math.min(100, Math.max(0, Number(facts.diskFreePct) || 0));
      var s3 = f >= 25 ? 100 : f >= 15 ? 80 : f >= 8 ? 50 : f >= 3 ? 25 : 5;
      sections.push({ id: 'disk', title: 'Disk breathing room', score: s3, light: trafficLight(s3),
        detail: f.toFixed(1) + '% of your main drive is free' +
          (f < 15 ? ' — Windows updates and apps struggle when space gets tight.' : '.') });
    }
    var overall = sections.length
      ? Math.round(sections.reduce(function (a, s) { return a + s.score; }, 0) / sections.length)
      : null;
    return { sections: sections, overall: overall, light: trafficLight(overall) };
  }

  /* Aggregate a flat file list [{path,size,modified}] into top folders
     (by immediate child of rootLabel) and top files. Paths use / or \. */
  function aggregateFiles(files, topN) {
    topN = topN || 15;
    var folders = Object.create(null), total = 0, count = 0; /* null-prototype: a folder literally named __proto__ must not pollute Object.prototype */
    // A corrupt scan entry (negative/NaN size, null row) must not poison
    // the total or push a folder past 100% of it.
    var sizeOf = function (f) {
      var s = Number(f && f.size);
      return isFinite(s) && s > 0 ? s : 0;
    };
    var sorted = (files || []).slice()
      .sort(function (a, b) { return sizeOf(b) - sizeOf(a); });
    (files || []).forEach(function (f) {
      f = f || {};
      total += sizeOf(f); count++;
      var parts = String(f.path || '').split(/[\\/]+/).filter(Boolean);
      var folder = parts.length > 1 ? parts[0] : '(files in this folder)';
      if (!folders[folder]) folders[folder] = { name: folder, size: 0, files: 0 };
      folders[folder].size += sizeOf(f); folders[folder].files++;
    });
    var topFolders = Object.keys(folders).map(function (k) { return folders[k]; })
      .sort(function (a, b) { return b.size - a.size; }).slice(0, topN);
    topFolders.forEach(function (f) { f.pct = total ? 100 * f.size / total : 0; });
    return { totalBytes: total, fileCount: count, topFolders: topFolders,
             topFiles: sorted.slice(0, topN) };
  }

  /* Instant filename search over an in-memory index [{name,path,size}].
     Exact-prefix hits first, then substring; case-insensitive. */
  function searchNames(index, query, limit) {
    limit = Math.floor(Number(limit));
    if (!isFinite(limit) || limit < 1) limit = 100;
    if (limit > 500) limit = 500;
    var rawQuery = String(query || '');
    if (rawQuery.length > 200) return []; /* cap over-long input before scanning */
    var q = rawQuery.trim().toLowerCase();
    if (!q) return [];
    var prefix = [], contains = [];
    for (var i = 0; i < (index || []).length; i++) {
      if (!index[i]) continue; /* corrupt scan row must not crash search */
      var name = String(index[i].name || '').toLowerCase();
      if (name.indexOf(q) === 0) prefix.push(index[i]);
      else if (name.indexOf(q) !== -1) contains.push(index[i]);
      if (prefix.length >= limit && contains.length >= limit) break;
    }
    return prefix.concat(contains).slice(0, limit);
  }

  var HEAVY_STARTUP = ['teams', 'spotify', 'discord', 'steam', 'epic', 'adobe',
    'creative cloud', 'onedrive', 'dropbox', 'google drive', 'skype', 'zoom',
    'slack', 'whatsapp', 'telegram', 'itunes', 'origin', 'battle.net',
    'riot', 'xbox', 'cortana', 'copilot', 'edge', 'chrome', 'firefox'];
  var LIGHT_STARTUP = ['security', 'defender', 'realtek', 'audio', 'bluetooth',
    'touchpad', 'synaptics', 'elan', 'hotkey', 'battery', 'driver'];

  function startupImpact(name, command) {
    var hay = (String(name || '') + ' ' + String(command || '')).toLowerCase();
    for (var i = 0; i < LIGHT_STARTUP.length; i++)
      if (hay.indexOf(LIGHT_STARTUP[i]) !== -1)
        return { level: 'Low', why: 'Looks like a driver or security helper — usually best left on.' };
    for (var j = 0; j < HEAVY_STARTUP.length; j++)
      if (hay.indexOf(HEAVY_STARTUP[j]) !== -1)
        return { level: 'High', why: 'A full app that loads at sign-in. Turning it off only delays it until you open it yourself.' };
    return { level: 'Medium', why: 'Loads at sign-in. If you do not use it daily, turning it off is safe and reversible in Settings.' };
  }

  /* Undo-log preview: exactly what Premium would change, before anything
     is applied. states: {id: currentValue|null}. */
  function undoPreview(states) {
    states = states || {};
    return PROMOTIONS.map(function (p) {
      var cur = Object.prototype.hasOwnProperty.call(states, p.id) ? states[p.id] : null;
      var state = promotionState(p, cur);
      return { id: p.id, title: p.title, currentState: state,
        currentValue: cur,
        change: state === 'calm' ? 'No change needed — already calm.'
          : 'Set ' + p.regName + ' to ' + p.calmValue + ' under ' + p.regPath + ' (your user only, no admin).',
        undo: cur === null || cur === undefined
          ? 'Remove the ' + p.regName + ' value again (back to the Windows default), or ' + p.undo
          : 'Set ' + p.regName + ' back to ' + cur + ', or ' + p.undo };
    });
  }

  /* Premium: duplicate candidates (same name+size, or same size when
     name differs only by " (1)"-style suffix) and large old files. */
  function duplicateCandidates(files) {
    var groups = Object.create(null); /* __proto__ filenames must not pollute Object.prototype */
    (files || []).forEach(function (f) {
      if (!f || !isFinite(Number(f.size)) || Number(f.size) <= 0) return;
      var base = String(f.name || '').toLowerCase().replace(/\s*\(\d+\)(?=\.[^.]+$|$)/, '');
      var key = base + '|' + f.size;
      (groups[key] = groups[key] || []).push(f);
    });
    return Object.keys(groups).filter(function (k) { return groups[k].length > 1; })
      .map(function (k) { return { key: k, files: groups[k],
        wastedBytes: groups[k][0].size * (groups[k].length - 1) }; })
      .sort(function (a, b) { return b.wastedBytes - a.wastedBytes; });
  }

  function largeOldFiles(files, nowMs, minBytes, minAgeDays) {
    minBytes = minBytes || 100 * 1024 * 1024;
    minAgeDays = minAgeDays || 180;
    var cutoff = (nowMs || Date.now()) - minAgeDays * 86400000;
    return (files || []).filter(function (f) {
      /* Corrupt scan rows (null, NaN size/modified) must not crash the
         Premium large-file scan, matching duplicateCandidates. */
      return f && isFinite(Number(f.size)) && Number(f.size) >= minBytes &&
        isFinite(Number(f.modified)) && Number(f.modified) > 0 &&
        Number(f.modified) < cutoff;
    }).sort(function (a, b) { return Number(b.size) - Number(a.size); });
  }

  /* Premium auto light/dark: should the theme be light at this hour? */
  function themeForHour(hour, lightFrom, darkFrom) {
    lightFrom = lightFrom === undefined ? 7 : lightFrom;
    darkFrom = darkFrom === undefined ? 19 : darkFrom;
    if (lightFrom === darkFrom) return 'light';
    if (lightFrom < darkFrom) return hour >= lightFrom && hour < darkFrom ? 'light' : 'dark';
    return hour >= lightFrom || hour < darkFrom ? 'light' : 'dark';
  }

  function exportReport(data) {
    data = data || {};
    var lines = ['OCHAGWU Calm PC — report', 'By Isaac Ochagwu Ijachi',
      'Generated: ' + (data.generatedAt || new Date().toISOString()), ''];
    if (data.audit) {
      lines.push('Calm score: ' + (data.audit.overall === null ? 'not measured' : data.audit.overall + ' / 100'));
      data.audit.sections.forEach(function (s) {
        lines.push('- ' + s.title + ': ' + s.score + '/100 — ' + s.detail);
      });
      lines.push('');
    }
    if (data.promotions) {
      lines.push('Promotions:');
      data.promotions.forEach(function (p) {
        lines.push('- ' + p.title + ': ' + p.currentState);
      });
      lines.push('');
    }
    if (data.undoLog && data.undoLog.length) {
      lines.push('Changes made by Calm PC Premium (all reversible):');
      data.undoLog.forEach(function (u) {
        lines.push('- ' + u.at + ' ' + u.title + ': ' + u.from + ' -> ' + u.to +
          ' (undo: ' + u.undo + ')');
      });
      lines.push('');
    }
    lines.push('Calm PC never needs admin, never disables updates or security,',
      'and every change it makes can be undone. No account, no tracking.');
    return lines.join('\n');
  }

  var api = { PREMIUM_PRICE_USD: PREMIUM_PRICE_USD, PROMOTIONS: PROMOTIONS,
    PROFILES: PROFILES, promotionById: promotionById, promotionState: promotionState,
    formatBytes: formatBytes, trafficLight: trafficLight, audit: audit,
    aggregateFiles: aggregateFiles, searchNames: searchNames,
    startupImpact: startupImpact, undoPreview: undoPreview,
    duplicateCandidates: duplicateCandidates, largeOldFiles: largeOldFiles,
    themeForHour: themeForHour, exportReport: exportReport };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CalmCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
