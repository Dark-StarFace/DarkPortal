const DB_NAME = "darkportal";
const DB_VERSION = 1;
const VIDEO_STORE = "videos";
const SETTINGS_KEY = "settings";

export const SEARCH_ENGINES = {
  google: {
    label: "Google",
    placeholderKey: "searchGoogle",
    url: "https://www.google.com/search?q=%s",
    lensUrl: "https://lens.google.com/",
  },
  duckduckgo: {
    label: "DuckDuckGo",
    placeholderKey: "searchDuck",
    url: "https://duckduckgo.com/?q=%s",
    lensUrl: "https://duckduckgo.com/?q=&iax=images&ia=images",
  },
  bing: {
    label: "Bing",
    placeholderKey: "searchBing",
    url: "https://www.bing.com/search?q=%s",
    lensUrl: "https://www.bing.com/visualsearch",
  },
  youtube: {
    label: "YouTube",
    placeholderKey: "searchYoutube",
    url: "https://www.youtube.com/results?search_query=%s",
    lensUrl: null,
  },
};

export const CLOCK_FONTS = {
  sans: { label: "Sans", value: '"Segoe UI", "Helvetica Neue", system-ui, sans-serif' },
  serif: { label: "Serif", value: 'Georgia, "Times New Roman", serif' },
  mono: { label: "Mono", value: '"Cascadia Mono", "Consolas", "Courier New", monospace' },
  display: { label: "Display", value: 'Impact, "Arial Black", system-ui, sans-serif' },
  rounded: { label: "Rounded", value: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif' },
};

export const DATE_FORMATS = {
  long: { weekday: "long", year: "numeric", month: "long", day: "numeric" },
  medium: { year: "numeric", month: "short", day: "numeric" },
  short: { year: "numeric", month: "2-digit", day: "2-digit" },
  weekday: { weekday: "long", month: "long", day: "numeric" },
  compact: { weekday: "short", month: "short", day: "numeric" },
  iso: null,
};

export const defaultSettings = {
  tabTitle: "New Tab",
  locale: "en",
  cycleMode: "lock",
  cycleOrder: "sequential",
  lockedVideoId: null,
  lastVideoId: null,
  lastVideoTime: 0,
  lastHourKey: "",
  lastUpdateCheckAt: 0,
  lastUpdateApplyAt: 0,
  lastUpdateApplyTarget: "",
  /** off | check | install — silent GitHub updates when a new tab opens */
  autoUpdate: "check",
  sequentialIndex: 0,
  showClock: true,
  showDate: true,
  showWeather: true,
  showSearch: true,
  showLinks: true,
  showGreeting: false,
  showBookmarks: false,
  showTodo: false,
  showPomodoro: false,
  showRss: false,
  showPrayer: false,
  showCurrency: false,
  showQuote: false,
  clockFormat: "24",
  dateFormat: "long",
  clockFont: "sans",
  searchEngine: "google",
  focusBehavior: "hide",
  /** none | library | preset — which wallpaper source is active */
  wallpaperSource: "none",
  wallpaperPresetId: "",
  updateAvailable: false,
  updateAvailableVersion: "",
  weatherQuery: "",
  weatherName: "",
  weatherLat: null,
  weatherLon: null,
  weatherUnit: "celsius",
  links: [],
  linksSort: "manual",
  linksColumns: 6,
  linksGapX: 8,
  linksGapY: 6,
  linksLabelSize: 11,
  todos: [],
  pomodoro: {
    workMin: 25,
    breakMin: 5,
    phase: "work",
    running: false,
    endsAt: 0,
    leftMs: null,
  },
  rssFeedUrl: "",
  prayerMethod: 20,
  currencyBase: "USD",
  currencySymbols: "IDR,EUR,JPY",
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
    bookmarks: 100,
    todo: 100,
    pomodoro: 100,
    rss: 100,
    prayer: 100,
    currency: 100,
    quote: 100,
  },
  /** Per-widget color override ("" = use global textStyle.color) */
  widgetColors: {
    bookmarks: "",
    todo: "",
    pomodoro: "",
    rss: "",
    prayer: "",
    currency: "",
    quote: "",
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
    bookmarks: { x: 50, y: 12 },
    todo: { x: 18, y: 58 },
    pomodoro: { x: 82, y: 58 },
    rss: { x: 18, y: 78 },
    prayer: { x: 82, y: 78 },
    currency: { x: 82, y: 38 },
    quote: { x: 50, y: 88 },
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

export const MEDIA_MAX_COUNT = 30;
export const MEDIA_MAX_FILE_BYTES = 400 * 1024 * 1024;

function normalizeLinks(links) {
  if (!Array.isArray(links)) return [];
  const out = [];
  for (const link of links) {
    const url = normalizeUrl(link?.url);
    if (!url) continue;
    out.push({
      id: link?.id || crypto.randomUUID(),
      title: typeof link?.title === "string" ? link.title : "",
      url,
      clickCount: Number(link?.clickCount) || 0,
    });
  }
  return out;
}

/** Count how many raw link entries would be dropped by http(s) validation. */
export function countDroppedLinks(rawLinks) {
  if (!Array.isArray(rawLinks)) return 0;
  return Math.max(0, rawLinks.length - normalizeLinks(rawLinks).length);
}

export async function getSettings() {
  const data = await chrome.storage.local.get(SETTINGS_KEY);
  const raw = data[SETTINGS_KEY] || {};
  return {
    ...defaultSettings,
    ...raw,
    links: normalizeLinks(raw.links ?? defaultSettings.links),
    todos: normalizeTodos(raw.todos ?? defaultSettings.todos),
    positions: { ...defaultSettings.positions, ...(raw.positions || {}) },
    wallpaper: { ...defaultSettings.wallpaper, ...(raw.wallpaper || {}) },
    textStyle: { ...defaultSettings.textStyle, ...(raw.textStyle || {}) },
    scales: { ...defaultSettings.scales, ...(raw.scales || {}) },
    widgetColors: { ...defaultSettings.widgetColors, ...(raw.widgetColors || {}) },
    quietHours: { ...defaultSettings.quietHours, ...(raw.quietHours || {}) },
    pomodoro: { ...defaultSettings.pomodoro, ...(raw.pomodoro || {}) },
  };
}

function normalizeTodos(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => ({
      id: item?.id || crypto.randomUUID(),
      text: String(item?.text || "").trim().slice(0, 120),
      done: Boolean(item?.done),
    }))
    .filter((item) => item.text)
    .slice(0, 40);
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
    widgetColors: { ...current.widgetColors, ...(patch.widgetColors || {}) },
    quietHours: { ...current.quietHours, ...(patch.quietHours || {}) },
    pomodoro: { ...current.pomodoro, ...(patch.pomodoro || {}) },
  };
  if ("links" in patch) next.links = normalizeLinks(patch.links);
  if ("todos" in patch) next.todos = normalizeTodos(patch.todos);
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
  if (file.size > MEDIA_MAX_FILE_BYTES) {
    throw new Error("File too large (max 400 MB)");
  }
  const existing = await listVideos();
  if (existing.length >= MEDIA_MAX_COUNT) {
    throw new Error(`Library full (max ${MEDIA_MAX_COUNT} items)`);
  }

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

/** Built-in wallpaper presets (extension-packaged; no IndexedDB until user uploads). */
export const WALLPAPER_PRESETS = [
  { id: "void", kind: "solid", color: "#050508", label: "Void" },
  { id: "ink", kind: "solid", color: "#0b1020", label: "Ink" },
  { id: "slate", kind: "solid", color: "#12151c", label: "Slate" },
  { id: "forest", kind: "solid", color: "#07140f", label: "Forest" },
  { id: "nebula", kind: "image", src: "wallpapers/nebula.svg", label: "Nebula" },
  { id: "aurora", kind: "image", src: "wallpapers/aurora.svg", label: "Aurora" },
  { id: "ember", kind: "image", src: "wallpapers/ember.svg", label: "Ember" },
];

export function getWallpaperPreset(id) {
  return WALLPAPER_PRESETS.find((p) => p.id === id) || null;
}

/** Known hosts → brand label (hostname without www). */
const SITE_NAMES = {
  "mail.google.com": "Gmail",
  "gmail.com": "Gmail",
  "drive.google.com": "Google Drive",
  "docs.google.com": "Google Docs",
  "sheets.google.com": "Google Sheets",
  "slides.google.com": "Google Slides",
  "calendar.google.com": "Google Calendar",
  "meet.google.com": "Google Meet",
  "photos.google.com": "Google Photos",
  "maps.google.com": "Google Maps",
  "translate.google.com": "Google Translate",
  "classroom.google.com": "Google Classroom",
  "google.com": "Google",
  "youtube.com": "YouTube",
  "youtu.be": "YouTube",
  "music.youtube.com": "YouTube Music",
  "github.com": "GitHub",
  "gist.github.com": "GitHub Gist",
  "gitlab.com": "GitLab",
  "twitter.com": "X",
  "x.com": "X",
  "facebook.com": "Facebook",
  "instagram.com": "Instagram",
  "linkedin.com": "LinkedIn",
  "reddit.com": "Reddit",
  "netflix.com": "Netflix",
  "spotify.com": "Spotify",
  "open.spotify.com": "Spotify",
  "whatsapp.com": "WhatsApp",
  "web.whatsapp.com": "WhatsApp",
  "telegram.org": "Telegram",
  "web.telegram.org": "Telegram",
  "discord.com": "Discord",
  "notion.so": "Notion",
  "figma.com": "Figma",
  "chatgpt.com": "ChatGPT",
  "chat.openai.com": "ChatGPT",
  "claude.ai": "Claude",
  "bing.com": "Bing",
  "duckduckgo.com": "DuckDuckGo",
  "wikipedia.org": "Wikipedia",
  "en.wikipedia.org": "Wikipedia",
  "twitch.tv": "Twitch",
  "tiktok.com": "TikTok",
  "amazon.com": "Amazon",
  "amazon.co.id": "Amazon",
  "shopee.co.id": "Shopee",
  "tokopedia.com": "Tokopedia",
  "bukalapak.com": "Bukalapak",
  "medium.com": "Medium",
  "stackoverflow.com": "Stack Overflow",
  "vercel.com": "Vercel",
  "netlify.com": "Netlify",
};

const MULTI_TLD = new Set(["co", "com", "or", "ne", "ac", "go", "sch", "gob", "gov"]);

function titleCaseLabel(value) {
  const s = String(value || "");
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function hostFromUrl(url) {
  return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
}

/** Friendly site name for labels when the user leaves Label blank. */
export function siteDisplayName(url) {
  try {
    const host = hostFromUrl(url);
    if (SITE_NAMES[host]) return SITE_NAMES[host];

    const parts = host.split(".").filter(Boolean);
    for (let i = 1; i < parts.length - 1; i += 1) {
      const suffix = parts.slice(i).join(".");
      if (SITE_NAMES[suffix]) return titleCaseLabel(parts[0]);
    }

    let brand = parts[0] || host;
    if (parts.length >= 3 && MULTI_TLD.has(parts[parts.length - 2])) {
      brand = parts[parts.length - 3];
    } else if (parts.length >= 2) {
      brand = parts[parts.length - 2];
    }
    return titleCaseLabel(brand);
  } catch {
    return "";
  }
}

/**
 * Official icons for apps where Google s2 returns the wrong brand
 * (e.g. mail.google.com → Google “G” instead of Gmail). All on gstatic.
 */
const SITE_ICONS = {
  "mail.google.com": "https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico",
  "gmail.com": "https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico",
  "drive.google.com": "https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png",
  "docs.google.com": "https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico",
  "sheets.google.com": "https://ssl.gstatic.com/docs/spreadsheets/favicon3.ico",
  "slides.google.com": "https://ssl.gstatic.com/docs/presentations/images/favicon5.ico",
  "photos.google.com": "https://ssl.gstatic.com/images/branding/product/1x/photos_48dp.png",
  "translate.google.com": "https://ssl.gstatic.com/translate/favicon.ico",
  "classroom.google.com": "https://ssl.gstatic.com/classroom/favicon.ico",
};

/** Canonical page URL for favicon lookup (gmail.com → mail.google.com). */
function faviconLookupUrl(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "gmail.com" || host === "mail.google.com") {
      return "https://mail.google.com/";
    }
    return `${parsed.origin}/`;
  } catch {
    return String(url || "");
  }
}

/**
 * Ordered favicon candidates. Prefer known brand icons, then gstatic V2
 * (correct for Gmail), then Google s2 as last resort.
 */
export function faviconCandidates(url) {
  const out = [];
  const push = (src) => {
    if (src && !out.includes(src)) out.push(src);
  };
  try {
    const host = hostFromUrl(url);
    push(SITE_ICONS[host]);
    const lookup = faviconLookupUrl(url);
    push(
      `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(lookup)}&size=64`
    );
    push(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`);
  } catch {
    /* ignore */
  }
  return out;
}

export function faviconUrl(url) {
  return faviconCandidates(url)[0] || "";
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

export function sortedLinks(links, mode = "manual") {
  const list = Array.isArray(links) ? links.slice() : [];
  if (mode === "alpha") {
    return list.sort((a, b) => {
      const ta = (a.title || siteDisplayName(a.url) || a.url || "").toLocaleLowerCase();
      const tb = (b.title || siteDisplayName(b.url) || b.url || "").toLocaleLowerCase();
      return ta.localeCompare(tb);
    });
  }
  if (mode === "frequent") {
    return list.sort((a, b) => (b.clickCount || 0) - (a.clickCount || 0));
  }
  return list;
}

export function formatDateText(date, settings) {
  const locale = settings.locale === "id" ? "id" : "en";
  const format = settings.dateFormat || "long";
  if (format === "iso") {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  const opts = DATE_FORMATS[format] || DATE_FORMATS.long;
  return date.toLocaleDateString(locale, opts);
}

export function buildGreeting(settings, date = new Date()) {
  if (settings.greetingMode === "custom") {
    return (settings.customQuote || "").trim();
  }
  const hour = date.getHours();
  const name = (settings.greetingName || "").trim();
  const locale = settings.locale === "id" ? "id" : "en";
  const pack = {
    en: {
      morning: "Good morning",
      afternoon: "Good afternoon",
      evening: "Good evening",
      night: "Good night",
    },
    id: {
      morning: "Selamat pagi",
      afternoon: "Selamat siang",
      evening: "Selamat sore",
      night: "Selamat malam",
    },
  }[locale];
  let hello = pack.morning;
  if (hour < 11) hello = pack.morning;
  else if (hour < 17) hello = pack.afternoon;
  else if (hour < 21) hello = pack.evening;
  else hello = pack.night;
  return name ? `${hello}, ${name}` : hello;
}
