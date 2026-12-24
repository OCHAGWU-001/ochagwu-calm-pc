# OCHAGWU Calm PC

By **Isaac Ochagwu Ijachi** 🇳🇬

See **what's eating your disk space**, **find files instantly**, and **calm
Windows promotions** — safely, in plain English, with **undo for everything**.
No admin. No account. Nothing changes without your say-so.

![OCHAGWU Calm PC](screenshot.png)
*(Screenshot shows sample data; the Windows app reads your real PC.)*

## Free (Basic)
- **Calm audit** with traffic lights: promotions & suggestions, startup load,
  disk breathing room. Every item explained — what it does, the risk, how to undo.
- **Folder sizes**: pick a folder or drive, see biggest folders/files first
  (File Explorer still can't show folder sizes). Read-only; folders Windows
  won't let us read are counted and skipped, never forced.
- **Instant filename search** across your own folders — local only, no web
  results, no Store suggestions mixed in.
- **Startup apps** list with plain High/Medium/Low impact labels + a direct
  link to Windows Startup settings.
- **Promotions check**: Copilot button, Widgets, Search highlights, Start
  recommendations, Settings suggestions, lock-screen tips, Explorer
  notifications, advertising ID, tailored experiences, app-launch tracking,
  silently-installed suggested apps — each with a deep-link to the correct
  Windows Settings page.
- **Undo-log preview**: every change the app could ever make, listed with its
  undo, before anything is applied.

## Premium — $0.99 one-off, no subscription
Two routes (both coming with the Store launch): an in-app add-on, and a
separate **OCHAGWU Calm PC Premium** app you pay for once and download
directly, everything unlocked, no ads. Premium is special features, not just
ad removal (free has no ads today):
- One-click reversible fixes for every promotion above + **Restore all**
  (puts everything back exactly as it was, from the undo log).
- **Calm / Focus / Gaming profiles**.
- **Duplicate & large-old-file finder** (Recycle-Bin-only delete).
- **Auto light/dark schedule**, **battery & background report**,
  **exportable report**.

Until Premium is live in the Store, the Premium screen says so plainly —
no fake purchase button, no charge today.

## Safety lane (by design)
Per-user (HKCU) settings and supported Settings deep-links only. No admin,
no Explorer DLL injection or shell hooks, no taskbar/Start replacement, no
telemetry-kill claims, no disabling updates or security, no removing system
components. The only restricted capability is `runFullTrust` (needed to read
your folders/settings and open Settings pages).

> Ads honesty: if ads ever enter the free version, every "no ads / no
> tracking" claim in this app, README, Store listing and privacy policy is
> removed in the same update.

## Run / test
Open `index.html` in any browser (pick a real folder to scan/search it;
settings checks show clearly-labelled sample data), or:
```bash
node tests/test_calm.js        # core logic, safety, seasonal, premium honesty
bash windows/build-windows.sh  # Windows EXE (Neutralino, embedded resources)
python3 windows/build-msix.py 1.0.0.0  # unsigned MSIX, valid block map; Store re-signs
python3 ../microsoft-store/build-premium-variant.py ochagwu-calm-pc "OCHAGWU Calm PC Premium" OchagwuCalmPCPremium
```

## Platforms
- Windows 10 (1809+) / Windows 11, x64: portable EXE + NSIS installer
  (desktop shortcut, welcome naming Isaac) + MSIX for the Microsoft Store
  (publisher OCHAGWU). Responsive, fullscreen with F11/Esc.
- **Windows-only v1, deliberately**: this is a Windows declutter utility —
  an Android companion could not read or calm a Windows PC, so shipping a
  pointless APK would break the genuine-usefulness rule. Parity yields here.
- 🎄 Christmas seasonal theme 1–27 December, auto-off 28 December
  (shared `seasonal.js`).

## Privacy
See `PRIVACY.md` — no account, no tracking, everything stays on your PC.

## Licence
Original code and artwork by Isaac Ochagwu Ijachi. No third-party libraries
in the app itself (Windows shell: Neutralinojs, MIT).
