# DarkPortal — Agent Handoff

Baca file ini dulu sebelum ubah apa pun. Hemat token: jangan scan ulang history chat.

## Apa ini
Chrome MV3 **New Tab** extension: wallpaper video/image lokal, UI minimalis (jam/tanggal/cuaca/search/links/greeting), settings accordion (+ How to), focus mode, quiet hours, in-app GitHub updates.

Path: `D:\Tools from Cursor\DarkPortal`  
GitHub: `https://github.com/Dark-StarFace/DarkPortal` (public, MIT)  
Keluarga brand: Darklyra · DarkAstra · Darkbinary (akun `Dark-StarFace`)  
Load unpacked: `chrome://extensions` → Developer mode → Load unpacked → folder yang berisi `manifest.json`.  
Jangan taruh di `C:\Config` (folder rahasia user).

**Versi terkini:** `1.4.5` (`manifest.json` + `VERSION` harus selalu sync).

## Stack file
- `manifest.json` — MV3, `chrome_url_overrides.newtab`, host perms weather + GitHub downloads
- `newtab.html` + `css/newtab.css`
- `js/storage.js` — settings (`chrome.storage.local`) + IndexedDB media (`darkportal` / store `videos`)
- `js/video.js` — engine video+image, pause/resume antar tab (+ `prefers-reduced-motion` pause)
- `js/layout.js` — drag widgets + snap (25/50/75 + align) + lock
- `js/weather.js` — Open-Meteo (+ multi-result geocode)
- `js/i18n.js` — string EN/ID ringan
- `js/updater.js` — check + **Update now** (digest SHA-256, ZIP path guard, critical files last, then reload)
- `js/vendor/fflate.mjs` — unzip untuk in-app update
- `js/newtab.js` — UI/orchestration
- `scripts/pack_extension.ps1` — bangun `release/DarkPortal-x.y.z.zip` (manifest di **root**, path `/` bukan `\`)
- `scripts/reset_releases.ps1` — recreate ladder release GitHub (jarang dipakai)
- `docs/CHANGELOG.md` + `docs/release_notes_v*.md`
- `README.md` — user-facing
- `LICENSE` / `NOTICE` / `VERSION`

## Keputusan produk (jangan mundur tanpa diminta)
- Universal: **upload media**, jangan hardcode path video user
- Overlay default **0**
- Focus double-click: **jangan** auto-fullscreen; F11 manual
- Focus cursor **tetap terlihat**
- Focus behavior:
  - `hide` = semua UI hilang
  - `minimal` = di luar fullscreen UI hilang; **saat F11** jam/tanggal/cuaca tengah bawah (**tanpa** search, **tanpa** glass/overlay)
- F11 = browser fullscreen (deteksi ukuran jendela vs screen), **bukan** hanya `document.fullscreenElement`
- Hotkey global **tidak** ditambah
- Export/import = **settings JSON saja**; media IndexedDB
- Quick links: hanya `http/https`; favicon Google s2
- Quiet hours: **dim brightness %**, video tetap play
- Layout: drag + **Lock positions** (default locked) + snap Canva-like
- Search/links: `transform: translate(-50%,-50%) scale(...)` biar center benar
- Settings panel: harus **bisa scroll** (`.settings-body` flex `1 1 0` + `height: 0` + `overflow-y: scroll`); panel ~520px
- No bottom hint on page; panduan di Settings → **How to**
- Voice/product name: **DarkPortal**
- **Bukan** Chrome Web Store (hindari biaya); update gratis via GitHub

## Updates (penting)
- UI: Settings → General → **Auto-update** (`off` / `check` / `install`) + **Check for updates** → **Update now** (atau **Download ZIP** fallback)
- Check: GitHub Releases API dulu; fallback `VERSION` di branch `main` (auto-install **hanya** release + SHA-256 digest)
- Update now: fetch `DarkPortal-*.zip` → verify digest bila ada → pilih folder Load unpacked (versi folder harus = running) → tulis file non-kritis dulu → **terakhir** `js/updater.js`, `js/newtab.js`, `newtab.html`, `VERSION`, `manifest.json` → `chrome.runtime.reload()` sekali
- Jangan tulis `manifest.json` di tengah loop (Chrome bisa buka tab baru / putus update)
- Folder handle: IndexedDB `darkportal-fs`. Bukan folder extract IDM.
- Host perms download: `github.com`, `objects.githubusercontent.com`, `release-assets.githubusercontent.com`
- Pack release: `powershell -File .\scripts\pack_extension.ps1` lalu `gh release create/upload … DarkPortal-x.y.z.zip`
- **Jangan** suruh user pakai GitHub “Source code” ZIP (nested folder → Chrome “Could not unzip” / icon path rusak kalau backslash)
- Load unpacked folder **beda** = extension ID baru → settings/media kosong; user harus **Remove** entry lama biar tidak dobel
- Reload / Update now ke folder **sama** → settings + library **tidak** reset
- Debug update gagal: `chrome://extensions` → Reload di folder kerja sering lebih andal daripada Update now yang rusak di build lama

## Versioning (pola Darklyra)
| Kind | Example | When |
|------|---------|------|
| Major | `1.0.0` | UX/brand besar |
| Minor | `1.3.0` | Fitur baru |
| Patch | `1.3.3` | Hotfix / polish |

`0.x` = prototype (pre-release di GitHub).  
Release notes wajib **Added / Changed / Fixed**.  
Latest published: **v1.4.5** (quick-link brand names + favicon fix + watermark “by”). Sebelumnya: 1.4.4 update order, 1.4.3 hardening.

## Settings penting (`defaultSettings` di storage.js)
tabTitle, locale, searchEngine, focusBehavior, autoUpdate (`off`|`check`|`install`), clockFont, dateFormat, textStyle, scales, greeting*, quietHours, positions, wallpaper{…}, cycleMode/Order, show* + showWatermark, links[] (+ clickCount), linksSort/Columns/GapX/GapY/LabelSize, lastUpdateCheckAt, lastUpdateApplyAt/Target

## Media caps
- Max **30** items; max **400 MB** per file (`MEDIA_MAX_*` di `storage.js`)

## Media
- `addMedia()` video + image; `kind: "video"|"image"`
- Thumb JPEG `thumbBlob`; preview modal
- Playback: visibility pause + `lastVideoId`/`lastVideoTime` resume (lock mode)

## Cara kerja cepat saat revisi
1. Edit di `D:\Tools from Cursor\DarkPortal`
2. User reload extension di `chrome://extensions` (atau Update now)
3. **Jangan commit/push/release kecuali diminta**
4. Kalau release: bump `VERSION` + `manifest.json`, tulis `docs/release_notes_vX.Y.Z.md` + CHANGELOG, pack ZIP, `gh release create` + upload asset
5. UI settings: English OK

## Preferensi user wallpaper
- CapCut export → 1080p Recommended, bukan 4K Highest
- FFmpeg compress opsional (`crf 26`)
- Video panjang OK; performa = pause/resume + file ringan

## Belum diminta / jangan ngarang
- Chrome Web Store publish
- Sync cloud, account, analytics
- Hotkeys
- Export blob video penuh
- Pindah balik ke Config
- Auto-hide minimal bar / slideshow interval (pernah disuggest, user skip)

## Pointer memori user
Personal store: `darkportal-handoff.md` (ringkas) → lalu baca **file ini**. Jangan ingest chat history.
