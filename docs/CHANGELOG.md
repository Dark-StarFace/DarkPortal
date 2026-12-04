# Changelog

All notable changes to DarkPortal are documented here.

## Versioning policy

Same idea as Darklyra / DarkAstra / Darkbinary:

| Kind | Example | When |
|------|---------|------|
| **Major** | `1.0.0` | Big UX / branding / breaking flow |
| **Minor** | `1.3.0` | New features, same overall flow |
| **Patch** | `1.2.1` | Fixes, copy, small polish |

Prototype builds use `0.x`. Product line starts at **1.0.0**.

Update path for users: Settings → **Check for updates** → download ZIP / `git pull` → Reload extension. Local settings & wallpapers stay in the browser.

---

## [1.3.0] — 2026-12-04 · Minor

- In-app **Check for updates** (GitHub Releases + `VERSION` fallback)
- Silent update check at most once per day
- Settings **How to** guide; removed bottom on-page hint
- Focus minimal bar: clock / date / weather only (no search, no glass chrome)
- Public GitHub under Dark-StarFace (MIT, family README)

## [1.2.0] — 2026-12-04 · Minor

- Focus modes: hide all UI, or minimal bar in F11 fullscreen
- Quiet hours brightness dim (video keeps playing)
- Greeting widget + appearance scales / text style
- F11 detection for browser fullscreen (not only Fullscreen API)
- Search/links keep centered `translate` when scaled

## [1.1.0] — 2026-12-03 · Minor

- Drag widgets freely with **Lock positions** (default locked)
- Canva-like snap guides (25 / 50 / 75 + align other widgets)
- Reset positions

## [1.0.0] — 2026-12-02 · Major

- **DarkPortal** product branding (replacing earlier ClearTab experiments)
- Settings accordion (General, Wallpaper, Layout, Weather, Links, …)
- IndexedDB media library: upload video **or** image, thumbs, preview, lock/cycle
- Wallpaper look: brightness, contrast, saturate, blur, overlay (default 0)
- Export / import **settings JSON only** (media stays local)
- Cycle modes: lock / every new tab / every hour

## [0.3.0] — 2026-12-01 · Prototype

- Weather via Open-Meteo (city search, C/F)
- Quick links (http/https) + Google favicon helper

## [0.2.0] — 2026-11-30 · Prototype

- Clock + date widgets
- Search box with engine picker (Google / DDG / Bing / YouTube)

## [0.1.0] — 2026-11-29 · Prototype

- Local video wallpaper engine
- Pause when leaving the tab, resume when returning

## [0.0.1] — 2026-11-28 · Prototype

- First Chrome MV3 New Tab shell (`chrome_url_overrides`)
- Empty portal canvas to build on
