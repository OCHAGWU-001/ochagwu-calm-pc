# OCHAGWU Calm PC v1.0 — build report (24 Dec 2026)

Built by Isaac Ochagwu Ijachi's Muse, per Isaac's 23 Dec approval.
Premium price aligned to Isaac's standing **$0.99** tier (the $1.99 in the
original brief predates it).

## Built
- Free Basic: calm audit (traffic lights), folder-size/disk-hog finder,
  instant filename search, startup list with impact labels, promotions check
  (11 items, what/risk/undo + Settings deep-links), undo-log preview.
- Premium (special features, not just ad removal): one-click reversible
  HKCU fixes + Restore all, Calm/Focus/Gaming profiles, duplicate &
  large-old-file finder, auto light/dark schedule, battery/background
  report, exportable report. Free screen honestly says Premium coming soon,
  $0.99, both routes (add-on + separate app), no charge today, no fake button.
- `builds/OchagwuCalmPC.exe` (2.7 MB, PE32+ x64, Neutralino embedded)
- `builds/OchagwuCalmPC-Setup.exe` (NSIS, desktop shortcut, welcome naming Isaac)
- `builds/OchagwuCalmPCPremium.exe` (separate Premium edition, unlocked,
  verified `separatePremium:true` embedded; free EXE verified NOT unlocked)
- `builds/OchagwuCalmPC_1.0.0.0_x64.msix` + `...Premium_1.0.0.0_x64.msix`
  (valid block map — every block SHA-256 verified against payload;
  MinVersion 10.0.17763.0; only `runFullTrust`; unsigned, Store re-signs)
- `screenshot.png` / `store/store-screenshot-1.png` (1280×800, PIL-rendered
  like Invoice/Calculator — headless Chrome blocked in this VM; sample data
  labelled in-image; audit maths verified against core: 41/100)
- GitHub: https://github.com/OCHAGWU-001/ochagwu-calm-pc (public, pushed)
- Windows-only v1 deliberately (Android companion cannot calm a Windows PC).

## Tests (evidence)
- `node tests/test_calm.js` — **16/16 passed**: definitions integrity
  (HKCU-only, what/risk/undo, deep-links), no unsafe claims, $0.99/no-fake-buy/
  no-ads-in-v1, promotion states, formatBytes, audit scoring/lights,
  folder aggregation, search prefix-first over 50k names (<1s), startup
  impact, undo-preview accuracy, profiles, duplicates/large-old, theme
  schedule incl. overnight wrap, export report, seasonal 1–27 Dec auto-off
  28 Dec, F11/Esc + responsive + sample labelling.
- Real nested-folder scan (Videos/sub, Docs): total 1.44 MB, top folder
  Videos 977 KB — aggregation correct. Permission-denied: this VM runs as
  root (chmod bypassed), so denial could not be reproduced locally; the
  Windows scan uses `-ErrorAction SilentlyContinue` + error count reported
  in UI ("skipped, not forced") — verify on a real Windows PC.
- Not yet verified on real Windows: PowerShell registry/startup/disk reads,
  Settings deep-links, Premium fix/restore writes, Recycle-Bin delete
  (finder lists only in v1 UI; delete button is Store-launch work).
  EXE not run on real Windows (same caveat as other Dec 23 apps).

## Store — HELD, not submitted
Isaac's excessive-submissions bar: new Store app submission allowed
**20 Jan 2027**. Submitting Calm PC now would risk the publisher account, so
submission + $0.99 add-on creation + name reservation are queued for then.
Full ready-to-submit listing, What's-new text, IARC answers and identity
check steps: `STORE-LISTING.md`. IARC Global Rating IDs to capture on
approval into the goal registry (no entry yet — nothing submitted).
