# DarkPortal v1.4.4

## Fixed
- **Update now** no longer reloads mid-write: `manifest.json` / `newtab.html` / core JS are written **last**, then a single reload
- Refuse the wrong install folder (disk version must match the running extension)
- After reload, toast confirms success — or warns if files landed elsewhere
- Skip silent auto-update for 10 minutes after an apply (stops new-tab thrash)
