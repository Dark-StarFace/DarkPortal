# Changelog

All notable changes to DarkPortal are documented here.

## Versioning policy

`MAJOR.FEATURE.PATCH` — ship fewer feature tags, patch freely:

| Kind | Example | When |
|------|---------|------|
| **Feature** (`1.x.0`) | `1.5.0` | Batch of **≥ 3** user-facing features (hold 1–2 until the batch is ready) |
| **Patch** (`1.4.x`) | `1.4.6` | Hotfixes / small polish — release anytime, as often as needed |
| **Breaking** (`x.0.0`) | `2.0.0` | Rare: brand / UX break that resets compatibility |

Do **not** bump the middle digit (or publish a feature GitHub release) for every single feature. Local Reload is enough while the feature queue fills. Patches stay cheap.

Each GitHub Release lists **Added** / **Changed** / **Fixed**.

Update path: Settings → **Check for updates** → **Update now** (or Download ZIP). Settings & wallpapers stay in the browser.

---

## [1.6.0] — 2026-12-05 · Feature

### Added
- Optional widgets: Bookmarks, To-do, Pomodoro, RSS, Prayer times, Currency, Daily quote
- Per-widget size + color; Layout toggles; drag with existing lock/snap
- Host/API: Aladhan (prayer), Frankfurter (FX), bookmarks permission, HTTP(S) for RSS feeds

## [1.5.0] — 2026-12-05 · Feature

### Added
- Quick-link context: Open in new tab / Open in new window
- Focus via watermark click (right-click → GitHub); update badge on gear
- Built-in wallpaper presets (solids + packaged SVGs)
- Per-widget settings sections (Clock / Date / Weather / Search / Links / Greeting)

### Changed
- Settings accordion auto-collapses on close
- Minimal focus bar: date left, clock center, weather right
- Removed hide-watermark toggle and double-click focus

### Fixed
- Wallpaper video stutter when opening Settings (deferred library render, lighter panel blur)

## [1.4.6] — 2026-12-05 · Patch

### Fixed
- Gmail (and other Google apps) favicon: official gstatic icon + faviconV2 (no more generic Google “G”)
- Quick links no longer “vanish” after add: fresh-list save, storage sync across tabs, letter fallback if icon fails

## [1.4.5] — 2026-12-05 · Patch

### Changed
- Quick links: blank label defaults to site brand name (e.g. Gmail), not the raw host/URL
- Watermark: `by DarkStarFace`

### Fixed
- Favicons for Google apps (Gmail, Drive, …) via DuckDuckGo icons + Google s2 fallback

## [1.4.4] — 2026-12-05 · Patch

### Fixed
- In-app update: write critical files last + folder version check so Chrome does not open new tabs mid-write / miss the real install folder

## [1.4.3] — 2026-12-05 · Patch

### Fixed
- Hardening: link import validation, ZIP path guards, SHA-256 update verify, safer auto-install countdown
- Perf/a11y: quieter wallpaper look updates, media caps, toast live region, reduced-motion pause

## [1.4.2] — 2026-12-04 · Patch

### Added
- Auto-update modes: Off / Check only (default) / Auto install when folder permission already granted

## [1.4.1] — 2026-12-04 · Patch

### Fixed
- In-app **Update now**: folder pick before download, clearer permission/ZIP errors, version verify before reload

## [1.4.0] — 2026-12-04 · Minor

### Added
- Quick links sort (manual / A–Z / most used), columns, gap X/Y, label size, right-click Edit/Delete
- Search visual-search button (Lens / Bing Visual / DDG Images by engine)
- Date format presets + EN/ID language
- Weather location dropdown for ambiguous cities
- DarkStarFace watermark (hideable) + widget font across UI text

### Changed
- Tighter default quick-link spacing; “Clock font” → Widget font

## [1.3.3] — 2026-12-04 · Patch

### Added
- In-app **Update now**: download ZIP → write into unpacked folder → reload extension
- Persist install-folder handle for later updates

### Changed
- Manual Download ZIP kept as fallback

## [1.3.2] — 2026-12-04 · Patch

### Fixed
- Settings panel scroll when accordion sections are open
- Open settings content no longer clipped at the panel bottom

### Changed
- Wider settings panel; roomier accordion padding
- Visible scrollbar gutter in settings

## [1.3.1] — 2026-12-04 · Patch

### Added
- In-app **Check for updates** (GitHub Releases API + `VERSION` fallback on `main`)
- Silent update check at most once per day (toast only when newer)
- **Open download** button when an update is available

### Fixed
- Host permissions for `api.github.com` and `raw.githubusercontent.com`
- Chrome-ready release ZIP (manifest at root, forward-slash icon paths)

---

## [1.3.0] — 2026-12-04 · Minor

### Added
- Settings accordion **How to** (full quick guide)
- Public GitHub under Dark-StarFace (MIT, family README / NOTICE / LICENSE)

### Changed
- Removed bottom on-page hint text (guide lives in Settings → How to)

---

## [1.2.1] — 2026-12-04 · Patch

### Changed
- Focus **minimal bar**: clock / date / weather only (search removed)
- Minimal bar chrome removed (no glass panel / border) — text only, centered bottom

### Fixed
- F11 browser fullscreen detection (Fullscreen API alone was not enough)
- Search & quick links stay horizontally centered when scale ≠ 100% (`translate` + `scale`)

---

## [1.2.0] — 2026-12-04 · Minor

### Added
- Focus mode (double-click empty area): hide all UI
- Focus behavior option: **minimal bar in F11 fullscreen**
- Quiet hours: dim wallpaper brightness on a schedule (video keeps playing)
- Greeting widget + appearance scales / text style controls

---

## [1.1.0] — 2026-12-03 · Minor

### Added
- Drag widgets freely
- **Lock positions** (default locked)
- Canva-like snap guides (25 / 50 / 75 + align other widgets)
- Reset positions

---

## [1.0.0] — 2026-12-02 · Major

### Added
- **DarkPortal** product branding
- Settings accordion (General, Wallpaper, Layout, Weather, Links, Appearance, …)
- IndexedDB media library: upload video **or** image, thumbs, preview, lock/cycle
- Wallpaper look: brightness, contrast, saturate, blur, overlay (default **0**)
- Export / import **settings JSON only** (media stays local)
- Cycle modes: lock current / every new tab / every hour

---

## [0.3.0] — 2026-12-01 · Prototype

### Added
- Weather via Open-Meteo (city search, °C / °F)
- Quick links (http/https) + Google favicon helper

---

## [0.2.0] — 2026-11-30 · Prototype

### Added
- Clock + date widgets
- Search box with engine picker (Google / DuckDuckGo / Bing / YouTube)

---

## [0.1.0] — 2026-11-29 · Prototype

### Added
- Local video wallpaper engine
- Pause when leaving the tab; resume when returning

---

## [0.0.1] — 2026-11-28 · Prototype

### Added
- First Chrome MV3 New Tab shell (`chrome_url_overrides`)
- Empty portal canvas to build on
