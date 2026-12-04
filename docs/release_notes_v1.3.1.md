# DarkPortal v1.3.1 · Patch

Free in-app updates via GitHub (no Chrome Web Store fee).

### Added
- Settings → General → **Check for updates** (GitHub Releases + `VERSION` fallback)
- Silent update check at most once per day (toast only when newer)
- **Open download** button when an update is available

### Fixed
- Host permissions for `api.github.com` and `raw.githubusercontent.com`

### Files
- `DarkPortal-1.3.1.zip` — Chrome-ready (manifest at ZIP root). Extract → Load unpacked.

### How to update
1. Download **`DarkPortal-1.3.1.zip`** (not “Source code”) **or** `git pull`
2. Extract / replace your DarkPortal folder
3. `chrome://extensions` → DarkPortal → **Reload**

Settings and wallpapers stay local in the browser.

> Dragging GitHub’s nested Source code ZIP into Chrome fails with “Could not unzip extension”.
