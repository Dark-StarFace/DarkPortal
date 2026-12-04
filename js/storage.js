const DB_NAME = "darkportal";
const DB_VERSION = 1;
const VIDEO_STORE = "videos";
const SETTINGS_KEY = "settings";

export const SEARCH_ENGINES = {
  google: {
    label: "Google",
    placeholder: "Search Google",
    url: "https://www.google.com/search?q=%s",
  },
  duckduckgo: {
    label: "DuckDuckGo",
    placeholder: "Search DuckDuckGo",
    url: "https://duckduckgo.com/?q=%s",
  },
  bing: {
    label: "Bing",
    placeholder: "Search Bing",
    url: "https://www.bing.com/search?q=%s",
  },
  youtube: {
    label: "YouTube",
    placeholder: "Search YouTube",
    url: "https://www.youtube.com/results?search_query=%s",
  },
};

export const CLOCK_FONTS = {
  sans: { label: "Sans", value: '"Segoe UI", "Helvetica Neue", system-ui, sans-serif' },
  serif: { label: "Serif", value: 'Georgia, "Times New Roman", serif' },
  mono: { label: "Mono", value: '"Cascadia Mono", "Consolas", "Courier New", monospace' },
  display: { label: "Display", value: 'Impact, "Arial Black", system-ui, sans-serif' },
  rounded: { label: "Rounded", value: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif' },
};

export const defaultSettings = {
  tabTitle: "New Tab",
  cycleMode: "lock",
  cycleOrder: "sequential",
  lockedVideoId: null,
  lastVideoId: null,
  lastVideoTime: 0,
  lastHourKey: "",
  lastUpdateCheckAt: 0,
  sequentialIndex: 0,
  showClock: true,
  showDate: true,
  showWeather: true,
  showSearch: true,
  showLinks: true,
  showGreeting: false,
  clockFormat: "24",
  clockFont: "sans",
  searchEngine: "google",
  focusBehavior: "hide",
  weatherQuery: "",
  weatherName: "",
  weatherLat: null,
  weatherLon: null,
  weatherUnit: "celsius",
  links: [],
  layoutLocked: true,
  openSettingsSection: "",
  greetingName: "",
  greetingMode: "auto",
  customQuote: "",
  textStyle: {
    color: "#ffffff",
    shadowOpacity: 45,
    shadowBlur: 18,
  },
  scales: {
    clock: 100,
    date: 100,
    weather: 100,
    search: 100,
    links: 100,
    greeting: 100,
  },
  quietHours: {
    enabled: false,
    start: "22:00",
    end: "07:00",
    dimPercent: 35,
  },
  positions: {
    clock: { x: 50, y: 28 },
    date: { x: 50, y: 40 },
    weather: { x: 50, y: 46 },
    search: { x: 50, y: 56 },
    links: { x: 50, y: 72 },
    greeting: { x: 50, y: 22 },
  },
  wallpaper: {
    brightness: 100,
    contrast: 100,
    saturate: 100,
    blur: 0,
    overlay: 0,
  },
};

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VIDEO_STORE)) {
        db.createObjectStore(VIDEO_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
  });
}

export async function getSettings() {
  const data = await chrome.storage.local.get(SETTINGS_KEY);
  const raw = data[SETTINGS_KEY] || {};
  return {
    ...defaultSettings,
    ...raw,
    positions: { ...defaultSettings.positions, ...(raw.positions || {}) },
    wallpaper: { ...defaultSettings.wallpaper, ...(raw.wallpaper || {}) },
    textStyle: { ...defaultSettings.textStyle, ...(raw.textStyle || {}) },
    scales: { ...defaultSettings.scales, ...(raw.scales || {}) },
    quietHours: { ...defaultSettings.quietHours, ...(raw.quietHours || {}) },
  };
}

export async function saveSettings(patch) {
  const current = await getSettings();
  const next = {
    ...current,
    ...patch,
    positions: { ...current.positions, ...(patch.positions || {}) },
    wallpaper: { ...current.wallpaper, ...(patch.wallpaper || {}) },
    textStyle: { ...current.textStyle, ...(patch.textStyle || {}) },
    scales: { ...current.scales, ...(patch.scales || {}) },
    quietHours: { ...current.quietHours, ...(patch.quietHours || {}) },
  };
  await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  return next;
}

export function exportableSettings(settings) {
  const {
    lastVideoTime,
    lastHourKey,
    sequentialIndex,
    openSettingsSection,
    ...rest
  } = settings;
  return {
    version: 2,
    app: "DarkPortal",
    exportedAt: new Date().toISOString(),
    settings: rest,
  };
}

export async function listVideos() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, "readonly");
    const store = tx.objectStore(VIDEO_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result || [])
        .map(({ blob, ...meta }) => meta)
        .sort((a, b) => a.created - b.created);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getVideoRecord(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, "readonly");
    const req = tx.objectStore(VIDEO_STORE).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function generateVideoThumbnail(sourceBlob, seekTo = 1) {
  const url = URL.createObjectURL(sourceBlob);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;

  try {
    await new Promise((resolve, reject) => {
      video.addEventListener("loadeddata", () => resolve(), { once: true });
      video.addEventListener("error", () => reject(new Error("Thumbnail source failed")), { once: true });
    });

    const duration = Number.isFinite(video.duration) ? video.duration : 1;
    const target = Math.min(Math.max(seekTo, 0.05), Math.max(duration * 0.12, 0.05));
    video.currentTime = target;

    await new Promise((resolve) => {
      video.addEventListener("seeked", () => resolve(), { once: true });
    });

    const width = 320;
    const ratio = video.videoWidth && video.videoHeight
      ? video.videoHeight / video.videoWidth
      : 9 / 16;
    const height = Math.max(1, Math.round(width * ratio));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(video, 0, 0, width, height);
    return await new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.84);
    });
  } finally {
    URL.revokeObjectURL(url);
    video.removeAttribute("src");
    video.load();
  }
}

async function generateImageThumbnail(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    const width = 320;
    const ratio = img.height / img.width || 0.56;
    const height = Math.max(1, Math.round(width * ratio));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(img, 0, 0, width, height);
    return await new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.84);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function addMedia(file) {
  const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|mkv)$/i.test(file.name);
  const isImage = file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name);
  if (!isVideo && !isImage) throw new Error("Pick a video or image file");

  const kind = isVideo ? "video" : "image";
  let thumbBlob = null;
  try {
    thumbBlob = kind === "video"
      ? await generateVideoThumbnail(file)
      : await generateImageThumbnail(file);
  } catch {
    thumbBlob = null;
  }

  const db = await openDb();
  const record = {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type || (kind === "video" ? "video/mp4" : "image/jpeg"),
    kind,
    size: file.size,
    created: Date.now(),
    blob: file,
    thumbBlob,
  };
  const tx = db.transaction(VIDEO_STORE, "readwrite");
  tx.objectStore(VIDEO_STORE).put(record);
  await txDone(tx);
  const { blob, ...meta } = record;
  return meta;
}

/** @deprecated use addMedia */
export async function addVideo(file) {
  return addMedia(file);
}

export async function ensureVideoThumbnail(id) {
  const record = await getVideoRecord(id);
  if (!record?.blob) return null;
  if (record.thumbBlob) return record.thumbBlob;

  try {
    const thumbBlob = record.kind === "image"
      ? await generateImageThumbnail(record.blob)
      : await generateVideoThumbnail(record.blob);
    const db = await openDb();
    const tx = db.transaction(VIDEO_STORE, "readwrite");
    tx.objectStore(VIDEO_STORE).put({ ...record, thumbBlob });
    await txDone(tx);
    return thumbBlob;
  } catch {
    return null;
  }
}

export async function deleteVideo(id) {
  const db = await openDb();
  const tx = db.transaction(VIDEO_STORE, "readwrite");
  tx.objectStore(VIDEO_STORE).delete(id);
  await txDone(tx);
}

export function hourKey(date = new Date()) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
}

export function faviconUrl(url) {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return "";
  }
}

export function normalizeUrl(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.href;
  } catch {
    return "";
  }
}

export function parseHm(value) {
  const [h, m] = String(value || "0:0").split(":").map((n) => Number(n));
  return (h || 0) * 60 + (m || 0);
}

export function inQuietHours(quiet, date = new Date()) {
  if (!quiet?.enabled) return false;
  const now = date.getHours() * 60 + date.getMinutes();
  const start = parseHm(quiet.start);
  const end = parseHm(quiet.end);
  if (start === end) return true;
  if (start < end) return now >= start && now < end;
  return now >= start || now < end;
}

export function buildGreeting(settings, date = new Date()) {
  if (settings.greetingMode === "custom") {
    return (settings.customQuote || "").trim();
  }
  const hour = date.getHours();
  const name = (settings.greetingName || "").trim();
  let hello = "Hello";
  if (hour < 11) hello = "Good morning";
  else if (hour < 17) hello = "Good afternoon";
  else if (hour < 21) hello = "Good evening";
  else hello = "Good night";
  return name ? `${hello}, ${name}` : hello;
}
