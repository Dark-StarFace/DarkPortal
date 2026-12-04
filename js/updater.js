const GITHUB_REPO = "Dark-StarFace/DarkPortal";
const RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
const VERSION_RAW = `https://raw.githubusercontent.com/${GITHUB_REPO}/main/VERSION`;
const RELEASES_PAGE = `https://github.com/${GITHUB_REPO}/releases`;
const ZIP_MAIN = `https://github.com/${GITHUB_REPO}/archive/refs/heads/main.zip`;
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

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
    let zipUrl = "";
    // Prefer packaged Chrome ZIP (manifest at root), not GitHub source archive.
    for (const asset of data.assets || []) {
      const name = String(asset.name || "").toLowerCase();
      const url = String(asset.browser_download_url || "");
      if (name.startsWith("darkportal-") && name.endsWith(".zip")) {
        zipUrl = url;
        break;
      }
    }
    if (!zipUrl) {
      for (const asset of data.assets || []) {
        const name = String(asset.name || "").toLowerCase();
        const url = String(asset.browser_download_url || "");
        if (name.endsWith(".zip") && !name.includes("source")) {
          zipUrl = url;
          break;
        }
      }
    }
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

export function shouldSilentCheck(lastCheckAt) {
  const last = Number(lastCheckAt) || 0;
  return Date.now() - last >= CHECK_INTERVAL_MS;
}

export { RELEASES_PAGE, ZIP_MAIN, GITHUB_REPO };
