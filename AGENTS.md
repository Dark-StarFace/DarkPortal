# DarkPortal — Agent Handoff

Baca file ini dulu sebelum ubah apa pun. Hemat token: jangan scan ulang history chat.

## Apa ini
Chrome MV3 **New Tab** extension: wallpaper video/image lokal, UI minimalis (jam/tanggal/cuaca/search/links/greeting), settings accordion (+ How to guide), focus mode, quiet hours. No bottom hint text on the page.

Path: `D:\Tools from Cursor\DarkPortal`  
GitHub: `https://github.com/Dark-StarFace/DarkPortal` (public, MIT, keluarga Darklyra / DarkAstra / Darkbinary)  
Load unpacked: `chrome://extensions` → Developer mode → Load unpacked → folder ini.  
Jangan taruh di `C:\Config` (folder rahasia user).

## Stack file
- `manifest.json` — MV3, `chrome_url_overrides.newtab`
- `newtab.html` + `css/newtab.css`
- `js/storage.js` — settings + IndexedDB media (`darkportal` / store `videos`)
- `js/video.js` — engine video+image, pause/resume antar tab
- `js/layout.js` — drag widgets + snap guides (25/50/75 + align widget lain) + lock
- `js/weather.js` — Open-Meteo
- `js/updater.js` — Check for updates (GitHub Releases + VERSION fallback)
- `js/newtab.js` — UI/orchestration
- `README.md` — install + how-to user-facing (GitHub-ready)
- `VERSION` — keep in sync with `manifest.json` version

## Keputusan produk (jangan mundur tanpa diminta)
- Universal: **upload media**, jangan hardcode path video user
- Overlay default **0** (wallpaper tidak dipaksa gelap)
- Focus double-click: **jangan** auto-fullscreen; F11 manual
- Focus cursor **tetap terlihat**
- Focus behavior:
  - `hide` = semua UI hilang
  - `minimal` = di luar fullscreen UI hilang; **saat F11** tampil jam/tanggal/cuaca di tengah bawah (tanpa search, tanpa chrome/overlay)
- Hotkey global **tidak** ditambah (takut bentrok saat ketik search)
- Export/import = **settings JSON saja**; media tetap di IndexedDB browser
- Quick links: hanya `http/https`; favicon Google s2; lokal
- Quiet hours: **dim brightness %**, video tetap play
- Layout: drag bebas + **Lock positions** (default locked) + snap Canva-like
- Voice/product name: **DarkPortal** (dark + galaxy portal)
- Updates: **Check for updates** + **Update now** (download ZIP → File System Access tulis folder → `chrome.runtime.reload()`). Bukan Chrome Web Store. Bump `manifest.json` + `VERSION`; upload asset `DarkPortal-*.zip` di release.
- Versioning (sama keluarga Darklyra): **Major** `X.0.0` = UX/brand besar; **Minor** `X.Y.0` = fitur baru; **Patch** `X.Y.Z` = hotfix. `0.x` = prototype (pre-release). Tiap release notes wajib **Added/Changed/Fixed**. Sumber: `docs/CHANGELOG.md` + `docs/release_notes_v*.md`.

## Settings penting (`defaultSettings` di storage.js)
tabTitle, searchEngine, focusBehavior, clockFont, textStyle, scales, greeting*, quietHours, positions, wallpaper{brightness,contrast,saturate,blur,overlay}, cycleMode/Order, show* toggles, links[]

## Media
- `addMedia()` terima video + image; `kind: "video"|"image"`
- Thumbnail JPEG disimpan `thumbBlob`; preview modal ada
- Playback: visibility pause + `lastVideoId`/`lastVideoTime` resume (lock mode)

## Cara kerja cepat saat revisi
1. Ubah file di folder di atas
2. Minta user reload extension di `chrome://extensions`
3. Jangan commit kecuali diminta
4. UI bahasa settings: English OK (sudah konsisten)

## Preferensi user terkait wallpaper Chrome
- Export CapCut → 1080p Recommended, bukan 4K Highest
- FFmpeg compress opsional (`crf 26`) kalau masih berat
- Mau video panjang OK; performa = pause/resume + file ringan

## Belum diminta / jangan ngarang
- Sync cloud, account, analytics
- Hotkeys
- Export blob video penuh
- Pindah balik ke Config
