# DarkPortal v1.3.3 · Patch

True in-app update (download → write folder → reload).

### Added
- **Update now** button: downloads `DarkPortal-*.zip`, asks once for your install folder (`manifest.json` inside), writes files, then `chrome.runtime.reload()`
- Remembers the folder handle for later updates (Chrome permission prompt only when needed)
- Host access for GitHub release asset downloads

### Changed
- Manual **Download ZIP** kept as fallback

### Files
- `DarkPortal-1.3.3.zip` — Chrome-ready package

### Notes
First jump from 1.3.2 → 1.3.3 may still use Download ZIP / Load unpacked once (older builds only had the link). After 1.3.3, later versions can use **Update now**.
