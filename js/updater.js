import { unzipSync } from "./vendor/fflate.mjs";

const GITHUB_REPO = "Dark-StarFace/DarkPortal";
const RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
const VERSION_RAW = `https://raw.githubusercontent.com/${GITHUB_REPO}/main/VERSION`;
const RELEASES_PAGE = `https://github.com/${GITHUB_REPO}/releases`;
const ZIP_MAIN = `https://github.com/${GITHUB_REPO}/archive/refs/heads/main.zip`;
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const HANDLE_DB = "darkportal-fs";
const HANDLE_STORE = "handles";
const HANDLE_KEY = "installDir";

export function localVersion() {
  try {
    return chrome.runtime.getManifest().version || "0.0.0";
  } catch {
    return "0.0.0";
  }
}

export function versionTuple(v) {
  const parts = [];
  for (const chunk of String(v || "").replace(/^v/i, "").split(".")) {
    const num = Number.parseInt(chunk.replace(/[^\d].*$/, ""), 10);
    parts.push(Number.isFinite(num) ? num : 0);
  }
  return parts.length ? parts : [0];
}

export function isNewer(remote, local) {
  const a = versionTuple(remote);
  const b = versionTuple(local);
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i += 1) {
    const x = a[i] || 0;
    const y = b[i] || 0;
    if (x > y) return true;
    if (x < y) return false;
  }
  return false;
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
    },
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return (await res.text()).trim();
}

function pickReleaseZipUrl(assets) {
  for (const asset of assets || []) {
    const name = String(asset.name || "").toLowerCase();
    const url = String(asset.browser_download_url || "");
    if (name.startsWith("darkportal-") && name.endsWith(".zip")) return url;
  }
  for (const asset of assets || []) {
    const name = String(asset.name || "").toLowerCase();
    const url = String(asset.browser_download_url || "");
    if (name.endsWith(".zip") && !name.includes("source")) return url;
  }
  return "";
}

export function isPackagedReleaseZip(url) {
  const value = String(url || "");
  if (!value) return false;
  if (/\/releases\/download\/[^/]+\/DarkPortal-.*\.zip$/i.test(value)) return true;
  if (/DarkPortal-\d+\.\d+\.\d+\.zip/i.test(value)) return true;
  return false;
}

/**
 * @returns {Promise<{
 *   local: string,
 *   remote: string,
 *   newer: boolean,
 *   htmlUrl: string,
 *   zipUrl: string,
 *   source: "release"|"branch",
 * }>}
 */
export async function checkForUpdates() {
  const local = localVersion();

  try {
    const data = await fetchJson(RELEASES_API);
    const remote = String(data.tag_name || "").replace(/^v/i, "");
    const htmlUrl = data.html_url || RELEASES_PAGE;
    let zipUrl = pickReleaseZipUrl(data.assets);
    // Prefer packaged asset only for Update now. Source-code archive is last resort for Download ZIP.
    if (!zipUrl && remote) {
      zipUrl = `https://github.com/${GITHUB_REPO}/archive/refs/tags/v${remote}.zip`;
    }
    if (!zipUrl) zipUrl = ZIP_MAIN;
    return {
      local,
      remote,
      newer: isNewer(remote, local),
      htmlUrl,
      zipUrl,
      source: "release",
    };
  } catch (error) {
    if (error?.status && error.status !== 404) throw error;
  }

  const remote = (await fetchText(VERSION_RAW)).replace(/^v/i, "");
  return {
    local,
    remote,
    newer: isNewer(remote, local),
    htmlUrl: RELEASES_PAGE,
    zipUrl: ZIP_MAIN,
    source: "branch",
  };
}

const CHECK_INTERVAL_INSTALL_MS = 6 * 60 * 60 * 1000;

export function shouldSilentCheck(lastCheckAt, autoUpdate = "check") {
  const mode = autoUpdate || "check";
  if (mode === "off") return false;
  const last = Number(lastCheckAt) || 0;
  const interval = mode === "install" ? CHECK_INTERVAL_INSTALL_MS : CHECK_INTERVAL_MS;
  return Date.now() - last >= interval;
}

/** Saved folder with write already granted — no picker / no permission prompt. */
export async function tryGetGrantedInstallDir() {
  try {
    const saved = await loadInstallDirHandle();
    if (!saved) return null;
    const state = await saved.queryPermission({ mode: "readwrite" });
    if (state !== "granted") return null;
    await saved.getFileHandle("manifest.json");
    return saved;
  } catch {
    return null;
  }
}

function openHandleDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(HANDLE_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(HANDLE_STORE)) {
        db.createObjectStore(HANDLE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveInstallDirHandle(handle) {
  const db = await openHandleDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(HANDLE_STORE, "readwrite");
    tx.objectStore(HANDLE_STORE).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function loadInstallDirHandle() {
  const db = await openHandleDb();
  const handle = await new Promise((resolve, reject) => {
    const tx = db.transaction(HANDLE_STORE, "readonly");
    const req = tx.objectStore(HANDLE_STORE).get(HANDLE_KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return handle;
}

async function ensureReadWrite(handle, { allowPrompt = true } = {}) {
  const opts = { mode: "readwrite" };
  let state = await handle.queryPermission(opts);
  if (state === "granted") return true;
  if (!allowPrompt) return false;
  state = await handle.requestPermission(opts);
  return state === "granted";
}

async function pickInstallDir() {
  if (!window.showDirectoryPicker) {
    throw new Error("This Chrome build cannot pick folders for in-app update");
  }
  const handle = await window.showDirectoryPicker({
    id: "darkportal-install",
    mode: "readwrite",
  });
  try {
    await handle.getFileHandle("manifest.json");
  } catch {
    throw new Error("Pick the DarkPortal folder that contains manifest.json (same folder you Load unpacked)");
  }
  if (!(await ensureReadWrite(handle))) {
    throw new Error("Write permission denied for that folder — click Allow when Chrome asks");
  }
  await saveInstallDirHandle(handle);
  return handle;
}

async function getInstallDir({ forcePick = false, allowPick = true } = {}) {
  if (!forcePick) {
    try {
      const saved = await loadInstallDirHandle();
      if (saved) {
        if (!(await ensureReadWrite(saved, { allowPrompt: allowPick }))) {
          if (!allowPick) {
            throw new Error("Install folder permission not granted yet — use Update now once");
          }
          throw new Error("Write permission denied — click Allow, or pick the folder again");
        }
        await saved.getFileHandle("manifest.json");
        return saved;
      }
    } catch (error) {
      if (!allowPick) throw error;
      if (error?.message?.includes("permission")) throw error;
      // stale / wrong folder → fall through to picker
    }
  }
  if (!allowPick) {
    throw new Error("No install folder saved yet — use Update now once to choose it");
  }
  return pickInstallDir();
}

function normalizeZipEntries(files) {
  const names = Object.keys(files).filter((n) => n && !n.endsWith("/"));
  if (names.includes("manifest.json")) {
    return Object.fromEntries(names.map((n) => [n, files[n]]));
  }

  const top = new Set(names.map((n) => n.split("/")[0]).filter(Boolean));
  if (top.size !== 1) {
    throw new Error("ZIP layout not recognized (no root manifest.json). Use DarkPortal-x.y.z.zip, not Source code.");
  }
  const prefix = `${[...top][0]}/`;
  const out = {};
  for (const name of names) {
    if (!name.startsWith(prefix)) continue;
    const rel = name.slice(prefix.length);
    if (!rel || rel.endsWith("/")) continue;
    out[rel] = files[name];
  }
  if (!out["manifest.json"]) {
    throw new Error("ZIP missing manifest.json after normalize");
  }
  return out;
}

async function writeEntry(dirHandle, relPath, data) {
  const parts = relPath.split("/").filter(Boolean);
  let current = dirHandle;
  for (let i = 0; i < parts.length - 1; i += 1) {
    current = await current.getDirectoryHandle(parts[i], { create: true });
  }
  const fileHandle = await current.getFileHandle(parts[parts.length - 1], { create: true });
  const writable = await fileHandle.createWritable();
  try {
    await writable.write(data);
  } finally {
    await writable.close();
  }
}

async function readTextFile(dirHandle, relPath) {
  const parts = relPath.split("/").filter(Boolean);
  let current = dirHandle;
  for (let i = 0; i < parts.length - 1; i += 1) {
    current = await current.getDirectoryHandle(parts[i]);
  }
  const fileHandle = await current.getFileHandle(parts[parts.length - 1]);
  const file = await fileHandle.getFile();
  return (await file.text()).trim();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Download release ZIP, write into the unpacked install folder, reload extension.
 * Manual Update now: picks folder first (user gesture).
 * Auto-install: allowPick=false — only uses a previously granted folder handle.
 */
export async function applyUpdateFromZip(
  zipUrl,
  { onStatus, expectedVersion, allowPick = true } = {}
) {
  if (!zipUrl) throw new Error("No download URL");
  if (!isPackagedReleaseZip(zipUrl)) {
    throw new Error("No packaged DarkPortal-*.zip on this release — use Download ZIP / extract manually");
  }

  // Folder first when picking is allowed (keeps user activation for the picker).
  if (allowPick) {
    onStatus?.("Choose the DarkPortal folder (the one with manifest.json)…");
  } else {
    onStatus?.("Using saved install folder…");
  }
  const dir = await getInstallDir({ allowPick });

  onStatus?.("Downloading update…");
  const res = await fetch(zipUrl, { cache: "no-store", redirect: "follow" });
  if (!res.ok) throw new Error(`Download failed (HTTP ${res.status})`);
  const contentType = String(res.headers.get("content-type") || "");
  const buffer = new Uint8Array(await res.arrayBuffer());
  if (buffer.byteLength < 64) throw new Error("Download empty — try Download ZIP fallback");
  if (contentType.includes("text/html")) {
    throw new Error("Download returned a web page, not a ZIP — check GitHub permissions / URL");
  }

  onStatus?.("Unpacking…");
  let raw;
  try {
    raw = unzipSync(buffer);
  } catch {
    throw new Error("Could not unzip download — file may be corrupt");
  }
  const files = normalizeZipEntries(raw);

  onStatus?.("Writing files…");
  const entries = Object.entries(files);
  for (let i = 0; i < entries.length; i += 1) {
    const [path, data] = entries[i];
    await writeEntry(dir, path, data);
    if (i === 0 || i % 5 === 0 || i === entries.length - 1) {
      onStatus?.(`Writing files… ${i + 1}/${entries.length}`);
    }
  }

  let writtenVersion = "";
  try {
    writtenVersion = (await readTextFile(dir, "VERSION")).replace(/^v/i, "");
  } catch {
    try {
      const manifestText = await readTextFile(dir, "manifest.json");
      writtenVersion = String(JSON.parse(manifestText).version || "");
    } catch {
      writtenVersion = "";
    }
  }

  if (expectedVersion && writtenVersion && writtenVersion !== String(expectedVersion).replace(/^v/i, "")) {
    throw new Error(`Wrote unexpected version ${writtenVersion} (wanted ${expectedVersion})`);
  }

  const label = writtenVersion || expectedVersion || "?";
  onStatus?.(`Installed v${label}. Reloading extension…`);
  await sleep(600);

  try {
    chrome.runtime.reload();
  } catch (error) {
    throw new Error(
      `Files written (v${label}), but auto-reload failed. Open chrome://extensions and click Reload. (${error?.message || "reload error"})`
    );
  }

  // If reload does not tear down this page, guide the user.
  await sleep(1500);
  onStatus?.(`Files written (v${label}). If UI looks unchanged, open chrome://extensions → Reload.`);
}

export { RELEASES_PAGE, ZIP_MAIN, GITHUB_REPO };
