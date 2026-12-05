# 🛠️ DarkPortal v1.4.4 · Patch

> Update now that doesn’t panic mid-write.

### 🔧 Fixed
- 📝 Critical files (`manifest`, `newtab`, core JS, `VERSION`) written **last**, then a **single** reload
- 📁 Refuse the wrong install folder (disk version must match the running extension)
- ✅ Toast confirms success — or warns if files landed elsewhere
- ⏱️ Skip silent auto-update for **10 minutes** after an apply (no new-tab thrash)

### 📦 Install
**`DarkPortal-1.4.4.zip`** · or bump via **Update now** from 1.4.3+.
