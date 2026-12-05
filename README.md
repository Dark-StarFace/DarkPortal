# DarkPortal

<p align="center">
  <img src="icons/icon128.png" alt="DarkPortal" width="88" height="88" />
</p>

<p align="center">
  <strong>🌌 Dark galaxy New Tab</strong><br/>
  Local video &amp; image wallpaper · calm widgets · focus mode
</p>

<p align="center">
  <a href="https://github.com/Dark-StarFace/DarkPortal/releases/latest"><img src="https://img.shields.io/github/v/release/Dark-StarFace/DarkPortal?style=for-the-badge&color=0D9488&label=%F0%9F%93%A6%20download" alt="Latest release" /></a>
  <img src="https://img.shields.io/badge/%F0%9F%9A%80%20platform-Chrome%20MV3-1E293B?style=for-the-badge" alt="Chrome MV3" />
  <img src="https://img.shields.io/badge/%F0%9F%93%9C%20license-MIT-3B82F6?style=for-the-badge" alt="MIT" />
  <img src="https://img.shields.io/badge/%F0%9F%94%92%20privacy-100%25%20local-059669?style=for-the-badge" alt="100% local" />
</p>

<p align="center">
  <a href="https://github.com/Dark-StarFace/DarkPortal/releases/latest"><strong>⬇️ Get the latest ZIP</strong></a>
  &nbsp;·&nbsp;
  Sibling of
  <a href="https://github.com/Dark-StarFace/darklyra">Darklyra</a>
  ·
  <a href="https://github.com/Dark-StarFace/DarkAstra">DarkAstra</a>
  ·
  <a href="https://github.com/Dark-StarFace/Darkbinary">Darkbinary</a>
</p>

Open a new tab → step into a dark galaxy portal. Your wallpapers stay on **this PC**. No account. No analytics. No Chrome Web Store fee.

---

## ✨ Why DarkPortal?

| | |
|---|---|
| 🎬 **Your media** | Upload MP4 / WebM / images — library lives in IndexedDB |
| 🧭 **Calm UI** | Clock, date, weather, search, quick links, greeting |
| 🎯 **Focus** | Double-click to hide chrome · **F11** for fullscreen (optional minimal bar) |
| 📌 **Layout you own** | Drag widgets, Canva-like snap, lock by default |
| 🌙 **Quiet hours** | Dim on a schedule — video keeps playing |
| 🔄 **Free updates** | In-app check from GitHub Releases — keep the same folder |

Sweet spot between Bonjourr and TablissNG — leaner, darker, fully local.

---

## 🚀 Install (Chrome / Edge)

### ✅ Recommended: release ZIP

1. 📦 Download **`DarkPortal-x.y.z.zip`** from [Releases](https://github.com/Dark-StarFace/DarkPortal/releases/latest)  
   → use the asset named `DarkPortal-…zip`, **not** “Source code”
2. 📂 Extract anywhere
3. 🧩 Open `chrome://extensions` (or `edge://extensions`)
4. 🛠️ Enable **Developer mode**
5. 📁 **Load unpacked** → folder that **directly** contains `manifest.json`
6. 🔕 Disable other New Tab extensions so they don’t fight

> ⚠️ Chrome rejects GitHub’s nested “Source code” ZIP (`Could not unzip extension`). Always extract first, or use the packaged `DarkPortal-*.zip`.

### 🧑‍💻 Or clone

```bash
git clone https://github.com/Dark-StarFace/DarkPortal.git
```

Then Load unpacked → the clone folder.

Uploaded wallpapers stay in **this browser**. Removing the extension clears them.

---

## 🎮 How to use

Open **⚙️ Settings** (gear, bottom-right) → **📖 How to** for the full guide.

| | Area | What to do |
|---|------|------------|
| 🖼️ | Wallpaper | Upload MP4 / WebM / image · prefer **1080p muted** |
| 🔁 | Cycle | Lock current · Every new tab · Every hour |
| 🖱️ | Layout | Unlock → drag (snap guides) → lock again |
| 🎯 | Focus | Double-click empty area · **F11** fullscreen · optional minimal bar |
| 🌙 | Quiet hours | Dim brightness on a schedule · video keeps playing |
| 💾 | Backup | Export / import **settings JSON only** (media stays local) |
| 🔄 | Updates | Settings → General → **Check for updates** (GitHub, free) |

**Esc** closes settings / preview, or exits focus mode.

### 🔄 Updating an existing install

From **v1.3.3+**:

1. Settings → General → **Check for updates**
2. **Update now** → pick your DarkPortal folder once (the one with `manifest.json`)
3. Extension writes files and reloads by itself

Fallback: **Download ZIP** → extract → Reload. Settings & wallpapers stay put.

---

## 🌟 Highlights

- 🎞️ Local video & image wallpapers with pause/resume across tabs  
- 🎨 Wallpaper look: brightness, contrast, saturation, blur, overlay  
- 🙈 Focus: hide all, or minimal bar in F11  
- 🧲 Drag widgets + Canva-like snap · lock by default  
- 🔎 Search engine picker · Lens · http/https quick links (sort, grid, edit)  
- 🌤️ Weather via Open-Meteo with city disambiguation  
- 🌐 EN / ID · date formats · **by DarkStarFace** watermark  
- 🌙 Quiet hours brightness dim  

---

## 🎥 Smooth playback tips

- Prefer **1080p / 30fps / muted** exports (CapCut Recommended, not 4K Highest)  
- Keep blur modest if the tab feels heavy  
- Prefer **Lock current** for long wallpapers you want to continue  

---

## 📁 Layout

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

## 🔒 Privacy

Everything stays on your machine: media in IndexedDB, settings in `chrome.storage.local`.  
Weather/geocoding → Open-Meteo · favicons → gstatic / Google helpers when you add links.

---

## 📐 Versioning

| Kind | Example | When |
|------|---------|------|
| 🚀 Feature | `1.5.0` | ≥ 3 new user-facing features in one release |
| 🩹 Patch | `1.4.6` | Hotfixes / polish (ship anytime) |
| 💥 Breaking | `2.0.0` | Rare compatibility / brand reset |

Feature work can land locally without a new GitHub tag until the batch is ready; patches stay frequent.  
Full notes: [docs/CHANGELOG.md](docs/CHANGELOG.md) · [Releases](https://github.com/Dark-StarFace/DarkPortal/releases).

---

## 📜 License

MIT — [LICENSE](LICENSE) · notices — [NOTICE](NOTICE)

Issues and PRs welcome. Keep changes focused; don’t commit personal wallpapers or secrets.

Keluarga brand **Darklyra** · Dark-StarFace · ✨
