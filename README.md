# DarkPortal

<p align="center">
  <img src="icons/icon128.png" alt="DarkPortal" width="72" height="72" />
</p>

<p align="center">
  <strong>Dark galaxy New Tab</strong> — local video/image wallpaper, calm widgets, focus mode.
</p>

<p align="center">
  <a href="https://github.com/Dark-StarFace/DarkPortal/releases/latest"><img src="https://img.shields.io/badge/download-v1.3.3-0D9488?style=for-the-badge" alt="Download v1.3.3" /></a>
  <img src="https://img.shields.io/badge/platform-Chrome%20MV3-1E293B?style=for-the-badge" alt="Chrome MV3" />
  <img src="https://img.shields.io/badge/license-MIT-3B82F6?style=for-the-badge" alt="MIT" />
</p>

<p align="center">
  <a href="https://github.com/Dark-StarFace/DarkPortal/releases/latest"><strong>Download ZIP →</strong></a>
  ·
  Sibling of
  <a href="https://github.com/Dark-StarFace/darklyra">Darklyra</a>
  ·
  <a href="https://github.com/Dark-StarFace/DarkAstra">DarkAstra</a>
  ·
  <a href="https://github.com/Dark-StarFace/Darkbinary">Darkbinary</a>
</p>

Minimal New Tab between Bonjourr and TablissNG: clock, date, weather, search, quick links, quiet hours, and draggable widgets with lock.  
Runs fully local — no accounts, no analytics, no cloud sync.

---

## Install (Chrome / Edge)

### Recommended: release ZIP

1. Download **`DarkPortal-x.y.z.zip`** from [Releases](https://github.com/Dark-StarFace/DarkPortal/releases/latest)  
   (use the asset named `DarkPortal-…zip`, **not** “Source code”)
2. Extract the ZIP anywhere
3. Open `chrome://extensions` (or `edge://extensions`)
4. Enable **Developer mode**
5. **Load unpacked** → select the extracted folder (the one that directly contains `manifest.json`)
6. Disable other New Tab extensions so they do not conflict

> Chrome cannot install GitHub’s nested “Source code” ZIP as-is (`Could not unzip extension`). Always extract first, or use the packaged `DarkPortal-*.zip` asset.

### Or clone

```bash
git clone https://github.com/Dark-StarFace/DarkPortal.git
```

Then Load unpacked → the clone folder.

Uploaded wallpapers stay in **this browser’s** IndexedDB. Removing the extension clears them.

---

## How to use

Open **Settings** (gear, bottom-right) → **How to** for the in-app guide. Short version:

| Area | What to do |
|------|------------|
| Wallpaper | Upload MP4 / WebM / image · prefer 1080p muted |
| Cycle | Lock current · Every new tab · Every hour |
| Layout | Unlock → drag (snap guides) → lock again |
| Focus | Double-click empty area to hide UI · **F11** for fullscreen · optional minimal clock/date/weather bar |
| Quiet hours | Dim brightness on a schedule · video keeps playing |
| Backup | Export / import **settings JSON only** (media stays local) |
| Updates | Settings → General → **Check for updates** (GitHub, free) |

**Escape** closes settings / preview, or exits focus mode.

### Updating an existing install

From **v1.3.3+**:

1. Settings → General → **Check for updates**
2. **Update now** → pick your DarkPortal folder once (the one with `manifest.json`)
3. Extension writes files and reloads by itself

Fallback: **Download ZIP** → extract → Reload. Settings and wallpapers stay in the browser.

---

## Highlights

- Local video & image wallpapers with pause/resume across tabs  
- Wallpaper look: brightness, contrast, saturation, blur, overlay  
- Focus: hide all, or minimal bar in F11  
- Drag widgets + Canva-like snap · lock by default  
- Search engine picker · visual search (Lens) · http/https quick links (sort, grid, spacing, right-click edit)  
- Weather via Open-Meteo with city disambiguation dropdown  
- EN / ID language · date formats · DarkStarFace watermark  
- Quiet hours brightness dim  

---

## Smooth playback tips

- Prefer **1080p / 30fps / muted** exports  
- Keep blur modest if the tab feels heavy  
- Prefer **Lock current** for long wallpapers you want to continue  

---

## Layout

```
DarkPortal/
  manifest.json      # Chrome MV3
  newtab.html
  css/newtab.css
  js/                # storage, video, layout, weather, UI
  icons/             # extension icons
  AGENTS.md          # agent handoff notes
```

---

## Privacy

Everything stays on your machine: media in IndexedDB, settings in `chrome.storage.local`.  
Weather/geocoding calls go to Open-Meteo; favicons use Google’s s2 service when you add links.

---

## Versioning

Same ladder as Darklyra / DarkAstra / Darkbinary:

| Kind | Example | When |
|------|---------|------|
| Major | `1.0.0` | Big UX / branding / breaking flow |
| Minor | `1.3.0` | New features, same flow |
| Patch | `1.2.1` | Fixes, copy, small polish |

`0.x` tags are historical prototypes. Full notes: [docs/CHANGELOG.md](docs/CHANGELOG.md) · [Releases](https://github.com/Dark-StarFace/DarkPortal/releases).

---

## License

MIT — [LICENSE](LICENSE) · notices — [NOTICE](NOTICE)

Issues and PRs welcome. Keep changes focused; don’t commit personal wallpapers or secrets.

Keluarga brand **Darklyra** · Dark-StarFace.
