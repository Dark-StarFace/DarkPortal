# 🛡️ DarkPortal v1.4.3 · Patch

> Hardening pass — safer updates, safer imports, quieter wallpaper ticks.

### 🔧 Fixed / Hardened
- 📥 Import: drop non-http(s) quick links + toast how many were removed
- 🚫 Update ZIP: reject unsafe paths (`..`, absolute, drive letters)
- 🔐 Verify GitHub asset **SHA-256** before writing
- ⏳ Auto-install: Releases with digest + folder grant · **5s countdown** (Esc cancels)
- 🎨 Wallpaper look only recomputes when quiet-hours state changes
- 📚 Media caps: **30** items · **400 MB** / file
- ♿ Toast `aria-live` · pause video when `prefers-reduced-motion`

### 📦 Install
**`DarkPortal-1.4.3.zip`** · Update now from 1.3.3+.
