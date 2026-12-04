# DarkPortal v1.4.3

## Fixed / Hardened
- Import settings: drop non-http(s) quick links and toast how many were removed
- Update ZIP: reject unsafe paths (`..`, absolute, drive letters)
- Verify GitHub release asset **SHA-256** before writing files
- Auto-install: only from Releases with digest + granted folder; **5s countdown** (Esc cancels)
- Wallpaper look no longer recomputed every clock tick (only when quiet-hours state changes)
- Media library caps: max 30 items, 400 MB per file
- Toast `aria-live`; pause wallpaper video when `prefers-reduced-motion`
