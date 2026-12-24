# Microsoft Store listing — OCHAGWU Calm PC (ready to submit)

**Status: HELD until 20 Jan 2027** — Isaac's excessive-submissions bar
(Microsoft: new app submission allowed 20 Jan 2027 after Elder Tongue Bridge
rejection). Packages are built and verified; do not submit before then.
On submission day: reserve names, confirm Partner Center package identities
match the MSIX manifests (`OCHAGWU.OCHAGWUCalmPC` /
`OCHAGWU.OCHAGWUCalmPCPremium`, publisher
`CN=842A765F-A754-4A08-90F0-3826F04445FE`, PublisherDisplayName OCHAGWU) —
rebuild MSIX if Partner Center assigns different identities. Then create the
$0.99 durable Premium add-on on the free app, set `addonStoreId` +
`separatePremiumStoreId` in `index.html`, rebuild free EXE/MSIX, and capture
IARC Global Rating IDs into
`~/workspace/goals/daily-github-app-builds/hidden_files/iarc-global-ratings.json`.

## Free app
- Name: **OCHAGWU Calm PC** · Price: Free · Category: Utilities + tools
  (secondary: Productivity) · Markets: same as other OCHAGWU apps (240)
- Package: `builds/OchagwuCalmPC_1.0.0.0_x64.msix` (valid block map,
  hashes verified; unsigned — Store re-signs)
- Manifest: Windows.Desktop MinVersion 10.0.17763.0; only restricted
  capability `runFullTrust` — Partner Center explanation: "Full-trust desktop
  utility: reads user-chosen folders and per-user settings, opens Windows
  Settings deep-links. No admin, no shell hooks."
- What's new (verify saved before submitting):
  > New app: see what's eating your disk space, find files instantly, and
  > calm Windows promotions — safely, with undo.
- Description:
  > Windows 11 slow? Ads and recommendations everywhere? OCHAGWU Calm PC
  > shows you what's going on in plain English — and never changes anything
  > without your say-so.
  >
  > • Folder size finder: see your biggest folders and files (File Explorer
  >   still can't show folder sizes) — find what's eating your disk space.
  > • Instant filename search across your folders. No web results, no Store
  >   suggestions — just your files, fast.
  > • Startup apps with plain impact labels, so sign-in can feel faster.
  > • Promotions check: Copilot button, Widgets news feed, Search
  >   highlights, Start recommendations and more — what each does, the risk,
  >   how to undo it, and a direct link to the right Settings page to disable
  >   ads and recommendations safely.
  > • Calm audit with traffic lights + an undo-log preview of every change
  >   the app could ever make, before anything happens.
  >
  > Safe by design: no admin, no scripts, no disabling updates or security,
  > no removing system components. No account, no tracking.
  >
  > Premium ($0.99 one-off, no subscription) adds one-click reversible
  > fixes + Restore all, Calm/Focus/Gaming profiles, duplicate & large-old
  > file finder, auto light/dark schedule, battery & background report and
  > an exportable report.
- Search keywords: folder size, disk space, declutter, Windows 11 slow,
  disable ads, disable recommendations, startup apps, file search, debloat safely
- Screenshots: `store/store-screenshot-1.png` (sample data labelled in-image)
- Privacy: `PRIVACY.md` (host at the usual OCHAGWU privacy URL; no account,
  no tracking — stated truthfully for v1.0)
- IARC: answer accurately — no violence/sex/language/gambling; ads = NO
  (v1.0 free has none); in-app purchases = YES once the $0.99 add-on exists
  (NO if submitted before the add-on is created — match reality at submit time).

## Separate Premium app
- Name: **OCHAGWU Calm PC Premium** · Price: **$0.99** one-off · same
  category/markets · Package: `builds/OchagwuCalmPCPremium_1.0.0.0_x64.msix`
- Description = free listing + "Premium edition: pay once, download
  directly, everything unlocked, no ads" + the special features above.
- What's new: "Premium edition launch."
- IARC: ads = NO, in-app purchases = NO (paid app, already unlocked).
- In-app add-on on the free app: $0.99 durable, productId `premium`.
