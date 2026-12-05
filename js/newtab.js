import {
  getSettings,
  saveSettings,
  listVideos,
  addMedia,
  deleteVideo,
  getVideoRecord,
  ensureVideoThumbnail,
  faviconCandidates,
  faviconUrl,
  siteDisplayName,
  normalizeUrl,
  defaultSettings,
  SEARCH_ENGINES,
  CLOCK_FONTS,
  WALLPAPER_PRESETS,
  exportableSettings,
  inQuietHours,
  buildGreeting,
  sortedLinks,
  formatDateText,
  countDroppedLinks,
} from "./storage.js";
import { createVideoEngine } from "./video.js";
import { geocodeCity, fetchWeather } from "./weather.js";
import { createLayoutController } from "./layout.js";
import {
  applyUpdateFromZip,
  checkForUpdates,
  isPackagedReleaseZip,
  localVersion,
  parseSha256Digest,
  shouldSilentCheck,
  tryGetGrantedInstallDir,
} from "./updater.js";
import { t } from "./i18n.js";
import {
  dailyQuoteFor,
  loadBookmarkBar,
  fetchPrayerTimes,
  fetchCurrencyRates,
  fetchRssItems,
  createPomodoroController,
} from "./extra-widgets.js";

const $ = (id) => document.getElementById(id);

const EXTRA_SCALE_KEYS = [
  "bookmarks",
  "todo",
  "pomodoro",
  "rss",
  "prayer",
  "currency",
  "quote",
];

const els = {
  video: $("wallpaper"),
  image: $("wallpaperImage"),
  stage: $("wallpaperStage"),
  clock: $("clock"),
  date: $("date"),
  weather: $("weather"),
  weatherIcon: $("weatherIcon"),
  weatherTemp: $("weatherTemp"),
  weatherPlace: $("weatherPlace"),
  greeting: $("greeting"),
  searchForm: $("widget-search"),
  searchInput: $("searchInput"),
  lensBtn: $("lensBtn"),
  links: $("widget-links"),
  watermark: $("watermark"),
  linkContextMenu: $("linkContextMenu"),
  watermarkContextMenu: $("watermarkContextMenu"),
  linkEditModal: $("linkEditModal"),
  linkEditTitle: $("linkEditTitle"),
  linkEditClose: $("linkEditClose"),
  linkEditLabel: $("linkEditLabel"),
  linkEditUrl: $("linkEditUrl"),
  linkEditSave: $("linkEditSave"),
  linkEditCancel: $("linkEditCancel"),
  settingsBtn: $("settingsBtn"),
  settingsBadge: $("settingsBadge"),
  settings: $("settings"),
  settingsClose: $("settingsClose"),
  settingsTitle: $("settingsTitle"),
  toast: $("toast"),
  locale: $("locale"),
  tabTitle: $("tabTitle"),
  searchEngine: $("searchEngine"),
  focusBehavior: $("focusBehavior"),
  autoUpdate: $("autoUpdate"),
  exportBtn: $("exportBtn"),
  importInput: $("importInput"),
  checkUpdateBtn: $("checkUpdateBtn"),
  applyUpdateBtn: $("applyUpdateBtn"),
  openUpdateBtn: $("openUpdateBtn"),
  updateStatus: $("updateStatus"),
  videoUpload: $("videoUpload"),
  videoList: $("videoList"),
  presetGrid: $("presetGrid"),
  cycleMode: $("cycleMode"),
  cycleOrder: $("cycleOrder"),
  wpBrightness: $("wpBrightness"),
  wpContrast: $("wpContrast"),
  wpSaturate: $("wpSaturate"),
  wpBlur: $("wpBlur"),
  wpOverlay: $("wpOverlay"),
  wpBrightnessVal: $("wpBrightnessVal"),
  wpContrastVal: $("wpContrastVal"),
  wpSaturateVal: $("wpSaturateVal"),
  wpBlurVal: $("wpBlurVal"),
  wpOverlayVal: $("wpOverlayVal"),
  wpResetBtn: $("wpResetBtn"),
  quietEnabled: $("quietEnabled"),
  quietStart: $("quietStart"),
  quietEnd: $("quietEnd"),
  quietDim: $("quietDim"),
  quietDimVal: $("quietDimVal"),
  clockFont: $("clockFont"),
  textColor: $("textColor"),
  textShadowOpacity: $("textShadowOpacity"),
  textShadowBlur: $("textShadowBlur"),
  textShadowOpacityVal: $("textShadowOpacityVal"),
  textShadowBlurVal: $("textShadowBlurVal"),
  scaleClock: $("scaleClock"),
  scaleDate: $("scaleDate"),
  scaleWeather: $("scaleWeather"),
  scaleSearch: $("scaleSearch"),
  scaleLinks: $("scaleLinks"),
  scaleGreeting: $("scaleGreeting"),
  scaleClockVal: $("scaleClockVal"),
  scaleDateVal: $("scaleDateVal"),
  scaleWeatherVal: $("scaleWeatherVal"),
  scaleSearchVal: $("scaleSearchVal"),
  scaleLinksVal: $("scaleLinksVal"),
  scaleGreetingVal: $("scaleGreetingVal"),
  showGreeting: $("showGreeting"),
  greetingName: $("greetingName"),
  greetingMode: $("greetingMode"),
  customQuote: $("customQuote"),
  showClock: $("showClock"),
  showDate: $("showDate"),
  showWeather: $("showWeather"),
  showSearch: $("showSearch"),
  showLinks: $("showLinks"),
  layoutLocked: $("layoutLocked"),
  resetLayoutBtn: $("resetLayoutBtn"),
  clockFormat: $("clockFormat"),
  dateFormat: $("dateFormat"),
  weatherQuery: $("weatherQuery"),
  weatherSearchBtn: $("weatherSearchBtn"),
  weatherPickWrap: $("weatherPickWrap"),
  weatherPick: $("weatherPick"),
  weatherStatus: $("weatherStatus"),
  weatherUnit: $("weatherUnit"),
  linksSort: $("linksSort"),
  linksColumns: $("linksColumns"),
  linksGapX: $("linksGapX"),
  linksGapY: $("linksGapY"),
  linksLabelSize: $("linksLabelSize"),
  linksColumnsVal: $("linksColumnsVal"),
  linksGapXVal: $("linksGapXVal"),
  linksGapYVal: $("linksGapYVal"),
  linksLabelSizeVal: $("linksLabelSizeVal"),
  linkTitle: $("linkTitle"),
  linkUrl: $("linkUrl"),
  linkAddBtn: $("linkAddBtn"),
  linkList: $("linkList"),
  previewModal: $("previewModal"),
  previewVideo: $("previewVideo"),
  previewImage: $("previewImage"),
  previewTitle: $("previewTitle"),
  previewClose: $("previewClose"),
  previewUseBtn: $("previewUseBtn"),
  minimalBar: $("minimalBar"),
  minClock: $("minClock"),
  minDate: $("minDate"),
  minWeather: $("minWeather"),
  metaGeneral: $("metaGeneral"),
  metaWallpaper: $("metaWallpaper"),
  metaLayout: $("metaLayout"),
  metaClock: $("metaClock"),
  metaDate: $("metaDate"),
  metaSearch: $("metaSearch"),
  metaWeather: $("metaWeather"),
  metaLinks: $("metaLinks"),
  metaQuiet: $("metaQuiet"),
  metaAppearance: $("metaAppearance"),
  metaGreeting: $("metaGreeting"),
  metaTodo: $("metaTodo"),
  showBookmarks: $("showBookmarks"),
  showTodo: $("showTodo"),
  showPomodoro: $("showPomodoro"),
  showRss: $("showRss"),
  showPrayer: $("showPrayer"),
  showCurrency: $("showCurrency"),
  showQuote: $("showQuote"),
  bookmarksRow: $("bookmarksRow"),
  todoForm: $("todoForm"),
  todoInput: $("todoInput"),
  todoList: $("todoList"),
  pomodoroPhase: $("pomodoroPhase"),
  pomodoroTime: $("pomodoroTime"),
  pomodoroStart: $("pomodoroStart"),
  pomodoroPause: $("pomodoroPause"),
  pomodoroReset: $("pomodoroReset"),
  pomodoroWorkMin: $("pomodoroWorkMin"),
  pomodoroBreakMin: $("pomodoroBreakMin"),
  rssFeedUrl: $("rssFeedUrl"),
  rssRefreshBtn: $("rssRefreshBtn"),
  rssStatus: $("rssStatus"),
  rssList: $("rssList"),
  prayerMethod: $("prayerMethod"),
  prayerRefreshBtn: $("prayerRefreshBtn"),
  prayerStatus: $("prayerStatus"),
  prayerList: $("prayerList"),
  currencyBase: $("currencyBase"),
  currencySymbols: $("currencySymbols"),
  currencyRefreshBtn: $("currencyRefreshBtn"),
  currencyStatus: $("currencyStatus"),
  currencyList: $("currencyList"),
  quoteText: $("quoteText"),
  quoteAuthor: $("quoteAuthor"),
  scaleBookmarks: $("scaleBookmarks"),
  scaleTodo: $("scaleTodo"),
  scalePomodoro: $("scalePomodoro"),
  scaleRss: $("scaleRss"),
  scalePrayer: $("scalePrayer"),
  scaleCurrency: $("scaleCurrency"),
  scaleQuote: $("scaleQuote"),
  scaleBookmarksVal: $("scaleBookmarksVal"),
  scaleTodoVal: $("scaleTodoVal"),
  scalePomodoroVal: $("scalePomodoroVal"),
  scaleRssVal: $("scaleRssVal"),
  scalePrayerVal: $("scalePrayerVal"),
  scaleCurrencyVal: $("scaleCurrencyVal"),
  scaleQuoteVal: $("scaleQuoteVal"),
  colorBookmarks: $("colorBookmarks"),
  colorTodo: $("colorTodo"),
  colorPomodoro: $("colorPomodoro"),
  colorRss: $("colorRss"),
  colorPrayer: $("colorPrayer"),
  colorCurrency: $("colorCurrency"),
  colorQuote: $("colorQuote"),
  widgets: {
    clock: $("widget-clock"),
    date: $("widget-date"),
    weather: $("widget-weather"),
    search: $("widget-search"),
    links: $("widget-links"),
    greeting: $("widget-greeting"),
    bookmarks: $("widget-bookmarks"),
    todo: $("widget-todo"),
    pomodoro: $("widget-pomodoro"),
    rss: $("widget-rss"),
    prayer: $("widget-prayer"),
    currency: $("widget-currency"),
    quote: $("widget-quote"),
  },
};

let settings = null;
let toastTimer = null;
let focusMode = false;
let previewObjectUrl = null;
let previewVideoId = null;
let weatherCandidates = [];
let lastWeatherSearchQuery = "";
let contextLinkId = null;
let editingLinkId = null;
let videoListRendered = false;
const thumbUrls = new Map();

function locale() {
  return settings?.locale === "id" ? "id" : "en";
}

function tr(key, vars) {
  return t(locale(), key, vars);
}

const engine = createVideoEngine(els.video, {
  imageEl: els.image,
  stageEl: els.stage,
  onChange: () => {
    if (videoListRendered) renderVideoList().catch(() => {});
    renderPresetGrid();
    updateSectionMetas();
  },
});

const layout = createLayoutController({
  getSettings: () => settings,
  setSettings: (next) => {
    settings = next;
  },
  onToast: showToast,
});

function showToast(text) {
  els.toast.hidden = false;
  els.toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 1400);
}

let pendingZipUrl = "";
let pendingPageUrl = "";
let pendingRemoteVersion = "";
let pendingZipDigest = "";
let pendingUpdateSource = "";
let updateBusy = false;
let autoInstallCancel = false;
let autoInstallCounting = false;
let lastQuietActive = null;

function setUpdateStatus(text) {
  if (els.updateStatus) els.updateStatus.textContent = text;
}

function showUpdateActions({ zipUrl = "", htmlUrl = "", remote = "", zipDigest = "", source = "" } = {}) {
  pendingZipUrl = isPackagedReleaseZip(zipUrl) ? zipUrl : "";
  pendingPageUrl = htmlUrl || zipUrl || "";
  pendingRemoteVersion = remote || "";
  pendingZipDigest = zipDigest || "";
  pendingUpdateSource = source || "";
  if (els.applyUpdateBtn) els.applyUpdateBtn.hidden = !pendingZipUrl;
  if (els.openUpdateBtn) els.openUpdateBtn.hidden = !pendingPageUrl;
}

function cancelAutoInstallCountdown() {
  autoInstallCancel = true;
}

function sleepMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function countdownAutoInstall(remoteLabel) {
  autoInstallCancel = false;
  autoInstallCounting = true;
  try {
    for (let sec = 5; sec >= 1; sec -= 1) {
      if (autoInstallCancel) {
        throw Object.assign(new Error("Auto-install cancelled"), { name: "AbortError" });
      }
      const msg = `Auto-install v${remoteLabel} in ${sec}s — press Esc to cancel`;
      setUpdateStatus(msg);
      showUpdateToast(msg);
      await sleepMs(1000);
    }
    if (autoInstallCancel) {
      throw Object.assign(new Error("Auto-install cancelled"), { name: "AbortError" });
    }
  } finally {
    autoInstallCounting = false;
  }
}

function showUpdateToast(text) {
  els.toast.hidden = false;
  els.toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 4200);
}

async function runUpdateCheck({ silent = false, allowAutoInstall = false } = {}) {
  if (!silent) {
    setUpdateStatus("Checking GitHub…");
    showToast("Checking for updates…");
  }
  try {
    const result = await checkForUpdates();
    settings = await saveSettings({ lastUpdateCheckAt: Date.now() });
    const label =
      `Current v${result.local} · Latest v${result.remote}` +
      (result.source === "branch" ? " (main)" : "");
    setUpdateStatus(label);

    if (result.newer) {
      settings = await saveSettings({
        updateAvailable: true,
        updateAvailableVersion: String(result.remote || ""),
      });
      applyUpdateBadge();
      showUpdateActions({
        zipUrl: result.zipUrl,
        htmlUrl: result.htmlUrl,
        remote: result.remote,
        zipDigest: result.zipDigest || "",
        source: result.source || "",
      });
      if (!pendingZipUrl) {
        setUpdateStatus(`${label} · packaged ZIP missing — use Download ZIP`);
        if (!silent) showToast(`Update available: v${result.remote}`);
        return result;
      }

      const mode = settings.autoUpdate || "check";
      const canAuto =
        allowAutoInstall &&
        mode === "install" &&
        pendingZipUrl &&
        result.source === "release" &&
        Boolean(parseSha256Digest(result.zipDigest || ""));

      if (canAuto) {
        const granted = await tryGetGrantedInstallDir();
        if (granted) {
          try {
            await countdownAutoInstall(result.remote);
            setUpdateStatus(`${label} · Auto-installing…`);
            await runApplyUpdate({ allowPick: false, fromAuto: true, requireDigest: true });
          } catch (error) {
            if (error?.name === "AbortError") {
              setUpdateStatus(`${label} · Auto-install cancelled`);
              showUpdateToast("Auto-install cancelled");
            } else {
              throw error;
            }
          }
          return result;
        }
        setUpdateStatus(`${label} · Auto-install needs Update now once (folder permission)`);
        showUpdateToast(`Update v${result.remote} ready — click Update now once`);
        return result;
      }

      if (allowAutoInstall && mode === "install" && !parseSha256Digest(result.zipDigest || "")) {
        setUpdateStatus(`${label} · No SHA-256 on release — use Update now`);
      }
      showUpdateToast(`Update available: v${result.remote}`);
      return result;
    }

    settings = await saveSettings({
      updateAvailable: false,
      updateAvailableVersion: "",
    });
    applyUpdateBadge();
    showUpdateActions({});
    if (!silent) showToast(`Up to date (v${result.local})`);
    return result;
  } catch (error) {
    const msg = error?.message || "Update check failed";
    setUpdateStatus(`Current v${localVersion()} · ${msg}`);
    showUpdateActions({});
    if (!silent) showToast(msg);
    return null;
  }
}

async function runApplyUpdate({ allowPick = true, fromAuto = false, requireDigest = false } = {}) {
  if (updateBusy) {
    if (!fromAuto) showUpdateToast("Update already running…");
    return;
  }
  if (!pendingZipUrl) {
    setUpdateStatus(`Current v${localVersion()} · No packaged ZIP — use Download ZIP`);
    showUpdateToast("No packaged ZIP for Update now");
    return;
  }
  updateBusy = true;
  if (els.applyUpdateBtn) els.applyUpdateBtn.disabled = true;
  try {
    await applyUpdateFromZip(pendingZipUrl, {
      expectedVersion: pendingRemoteVersion,
      expectedDigest: pendingZipDigest,
      requireDigest: requireDigest || fromAuto,
      allowPick,
      onStatus: (text) => {
        setUpdateStatus(text);
        showUpdateToast(text);
      },
    });
  } catch (error) {
    const msg = error?.message || "Update failed";
    if (error?.name === "AbortError") {
      setUpdateStatus(`Current v${localVersion()} · Folder pick cancelled`);
      showUpdateToast(
        fromAuto
          ? "Auto-install cancelled"
          : "Update cancelled — pick the Load unpacked folder"
      );
    } else {
      setUpdateStatus(`Current v${localVersion()} · ${msg}`);
      showUpdateToast(msg);
    }
  } finally {
    updateBusy = false;
    if (els.applyUpdateBtn) els.applyUpdateBtn.disabled = false;
  }
}

async function maybeSilentUpdateCheck() {
  const mode = settings?.autoUpdate || "check";
  // Avoid update thrash right after an apply (reload opens a fresh new tab).
  const appliedAt = Number(settings?.lastUpdateApplyAt) || 0;
  if (appliedAt && Date.now() - appliedAt < 10 * 60 * 1000) return;
  if (!shouldSilentCheck(settings?.lastUpdateCheckAt, mode)) return;
  await runUpdateCheck({ silent: true, allowAutoInstall: mode === "install" });
}

async function noteUpdateApplyResult() {
  const target = String(settings?.lastUpdateApplyTarget || "").replace(/^v/i, "");
  if (!target) return;
  const local = localVersion();
  const appliedAt = Number(settings?.lastUpdateApplyAt) || 0;
  const recent = appliedAt && Date.now() - appliedAt < 5 * 60 * 1000;
  if (local === target) {
    showUpdateToast(`Updated to v${local}`);
    setUpdateStatus(`Current v${local} · update OK`);
    settings = await saveSettings({
      lastUpdateApplyTarget: "",
      lastUpdateApplyAt: 0,
      updateAvailable: false,
      updateAvailableVersion: "",
    });
    applyUpdateBadge();
    return;
  }
  if (recent) {
    setUpdateStatus(
      `Current v${local} · wrote v${target} but this load is still old — wrong folder or click Reload on chrome://extensions`
    );
    showUpdateToast("Update files missed this install folder — check folder / Reload");
  }
}

function isInteractiveTarget(target) {
  return Boolean(
    target.closest(
      "a, button, input, select, textarea, label, .settings, .settings-btn, .widget, .preview-modal, .minimal-bar, .ctx-menu, .watermark"
    )
  );
}

function isFullscreen() {
  // Fullscreen API (rare here) OR browser F11 (no chrome UI).
  // F11 does not set document.fullscreenElement.
  if (document.fullscreenElement) return true;
  const w = Math.max(window.outerWidth, window.innerWidth);
  const h = Math.max(window.outerHeight, window.innerHeight);
  return w >= screen.width - 1 && h >= screen.height - 1;
}

function syncFocusPresentation() {
  const minimal =
    focusMode &&
    settings?.focusBehavior === "minimal" &&
    isFullscreen();

  document.body.classList.toggle("focus-mode", focusMode);
  document.body.classList.toggle("focus-minimal-bar", minimal);
  els.minimalBar.hidden = !minimal;
}

function enterFocus() {
  focusMode = true;
  syncFocusPresentation();
  applyWatermark();
  showToast(
    settings.focusBehavior === "minimal" && isFullscreen()
      ? "Minimal focus bar"
      : "Focus mode"
  );
}

function exitFocus() {
  focusMode = false;
  syncFocusPresentation();
  applyWatermark();
  showToast("UI back");
}

function toggleFocus() {
  if (focusMode) exitFocus();
  else enterFocus();
}

function applyTabTitle() {
  document.title = (settings.tabTitle || "New Tab").trim() || "New Tab";
}

function applySearchEngine() {
  const engineCfg = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;
  const key = engineCfg.placeholderKey || "searchGoogle";
  els.searchInput.placeholder = tr(key);
  const hasLens = Boolean(engineCfg.lensUrl);
  if (els.lensBtn) {
    els.lensBtn.hidden = !hasLens;
    els.lensBtn.title = tr("openLens");
    els.lensBtn.setAttribute("aria-label", tr("openLens"));
  }
}

function applyWatermark() {
  if (!els.watermark) return;
  els.watermark.hidden = false;
  els.watermark.title = focusMode ? "Exit focus mode" : "Enter focus mode";
}

function applyUpdateBadge() {
  if (!els.settingsBadge) return;
  const show = Boolean(settings?.updateAvailable);
  els.settingsBadge.hidden = !show;
  els.settingsBadge.setAttribute("aria-hidden", show ? "false" : "true");
  if (els.settingsBtn) {
    els.settingsBtn.title = show
      ? `Settings · Update v${settings.updateAvailableVersion || ""} available`
      : "Settings";
  }
}

function applyUiLanguage() {
  document.documentElement.lang = locale() === "id" ? "id" : "en";
  if (els.settingsTitle) els.settingsTitle.textContent = tr("settingsTitle");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    el.textContent = tr(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (!key) return;
    el.setAttribute("placeholder", tr(key));
  });
  if (els.linkEditTitle) els.linkEditTitle.textContent = tr("editLink");
  if (els.linkEditSave) els.linkEditSave.textContent = tr("save");
  if (els.linkEditCancel) els.linkEditCancel.textContent = tr("cancel");
  const openTabBtn = els.linkContextMenu?.querySelector('[data-action="open-tab"]');
  const openWinBtn = els.linkContextMenu?.querySelector('[data-action="open-window"]');
  const editBtn = els.linkContextMenu?.querySelector('[data-action="edit"]');
  const delBtn = els.linkContextMenu?.querySelector('[data-action="delete"]');
  if (openTabBtn) openTabBtn.textContent = tr("openInNewTab");
  if (openWinBtn) openWinBtn.textContent = tr("openInNewWindow");
  if (editBtn) editBtn.textContent = tr("edit");
  if (delBtn) delBtn.textContent = tr("delete");
  const ghBtn = els.watermarkContextMenu?.querySelector('[data-action="open-github"]');
  if (ghBtn) ghBtn.textContent = tr("openGithub");
  applySearchEngine();
}

function effectiveBrightness() {
  const base = settings.wallpaper?.brightness ?? 100;
  if (!inQuietHours(settings.quietHours)) return base;
  const dim = settings.quietHours.dimPercent || 0;
  return Math.max(20, Math.round(base * (1 - dim / 100)));
}

function applyWallpaperLook() {
  const wp = settings.wallpaper || defaultSettings.wallpaper;
  const root = document.documentElement;
  root.style.setProperty("--wp-brightness", `${effectiveBrightness()}%`);
  root.style.setProperty("--wp-contrast", `${wp.contrast}%`);
  root.style.setProperty("--wp-saturate", `${wp.saturate}%`);
  root.style.setProperty("--wp-blur", `${wp.blur}px`);
  root.style.setProperty("--overlay", String((wp.overlay || 0) / 100));
}

function applyAppearance() {
  const root = document.documentElement;
  const font = CLOCK_FONTS[settings.clockFont] || CLOCK_FONTS.sans;
  const color = settings.textStyle?.color || "#ffffff";
  const opacity = (settings.textStyle?.shadowOpacity ?? 45) / 100;
  const blur = settings.textStyle?.shadowBlur ?? 18;
  const cols = Math.min(10, Math.max(2, Number(settings.linksColumns) || 6));
  const gapX = Math.min(28, Math.max(0, Number(settings.linksGapX) ?? 8));
  const gapY = Math.min(28, Math.max(0, Number(settings.linksGapY) ?? 6));
  const labelSize = Math.min(16, Math.max(9, Number(settings.linksLabelSize) || 11));
  root.style.setProperty("--clock-font", font.value);
  root.style.setProperty("--widget-font", font.value);
  root.style.setProperty("--text", color);
  root.style.setProperty("--muted", hexToRgba(color, 0.72));
  root.style.setProperty("--faint", hexToRgba(color, 0.42));
  root.style.setProperty("--text-shadow", `0 8px ${blur}px rgba(0, 0, 0, ${opacity})`);
  root.style.setProperty("--scale-clock", String((settings.scales.clock || 100) / 100));
  root.style.setProperty("--scale-date", String((settings.scales.date || 100) / 100));
  root.style.setProperty("--scale-weather", String((settings.scales.weather || 100) / 100));
  root.style.setProperty("--scale-search", String((settings.scales.search || 100) / 100));
  root.style.setProperty("--scale-links", String((settings.scales.links || 100) / 100));
  root.style.setProperty("--scale-greeting", String((settings.scales.greeting || 100) / 100));
  for (const key of EXTRA_SCALE_KEYS) {
    root.style.setProperty(`--scale-${key}`, String((settings.scales?.[key] || 100) / 100));
  }
  root.style.setProperty("--links-cols", String(cols));
  root.style.setProperty("--links-gap-x", `${gapX}px`);
  root.style.setProperty("--links-gap-y", `${gapY}px`);
  root.style.setProperty("--links-label-size", `${labelSize}px`);
  applyExtraWidgetColors();
}

function applyExtraWidgetColors() {
  const fallback = settings.textStyle?.color || "#ffffff";
  const map = [
    ["bookmarksCard", "bookmarks"],
    ["todoCard", "todo"],
    ["pomodoroCard", "pomodoro"],
    ["rssCard", "rss"],
    ["prayerCard", "prayer"],
    ["currencyCard", "currency"],
    ["quoteCard", "quote"],
  ];
  for (const [id, key] of map) {
    const el = $(id);
    if (!el) continue;
    el.style.color = settings.widgetColors?.[key] || fallback;
  }
}

function hexToRgba(hex, alpha) {
  const raw = String(hex || "#ffffff").replace("#", "");
  const full = raw.length === 3
    ? raw.split("").map((c) => c + c).join("")
    : raw;
  const n = Number.parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function updateClock() {
  const now = new Date();
  const tag = locale() === "id" ? "id" : "en";
  const timeText = now.toLocaleTimeString(tag, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: settings.clockFormat === "12",
  });
  const dateText = formatDateText(now, settings);
  els.clock.textContent = timeText;
  els.date.textContent = dateText;
  els.minClock.textContent = timeText;
  els.minDate.textContent = dateText;
  els.greeting.textContent = buildGreeting(settings, now);
  const quiet = inQuietHours(settings.quietHours);
  if (quiet !== lastQuietActive) {
    lastQuietActive = quiet;
    applyWallpaperLook();
  }
}

function applyLayoutVisibility() {
  els.widgets.clock.hidden = !settings.showClock;
  els.widgets.date.hidden = !settings.showDate;
  els.widgets.weather.hidden = !settings.showWeather;
  els.widgets.search.hidden = !settings.showSearch;
  els.widgets.links.hidden = !settings.showLinks;
  els.widgets.greeting.hidden = !settings.showGreeting;
  if (els.widgets.bookmarks) els.widgets.bookmarks.hidden = !settings.showBookmarks;
  if (els.widgets.todo) els.widgets.todo.hidden = !settings.showTodo;
  if (els.widgets.pomodoro) els.widgets.pomodoro.hidden = !settings.showPomodoro;
  if (els.widgets.rss) els.widgets.rss.hidden = !settings.showRss;
  if (els.widgets.prayer) els.widgets.prayer.hidden = !settings.showPrayer;
  if (els.widgets.currency) els.widgets.currency.hidden = !settings.showCurrency;
  if (els.widgets.quote) els.widgets.quote.hidden = !settings.showQuote;
}

function updateSectionMetas() {
  els.metaGeneral.textContent = settings.tabTitle || "New Tab";
  const count = els.videoList?.dataset.count || "0";
  els.metaWallpaper.textContent = `${count} media`;
  els.metaLayout.textContent = settings.layoutLocked ? "Positions locked" : "Drag unlocked";
  els.metaWeather.textContent = settings.weatherName || "No city";
  const links = settings.links?.length || 0;
  els.metaLinks.textContent = `${links} link${links === 1 ? "" : "s"}`;
  els.metaQuiet.textContent = settings.quietHours?.enabled ? "Enabled" : "Off";
  els.metaAppearance.textContent = CLOCK_FONTS[settings.clockFont]?.label || "Font";
  els.metaGreeting.textContent = settings.showGreeting
    ? (settings.greetingName || "On")
    : "Off";
  if (els.metaTodo) {
    const n = settings.todos?.length || 0;
    els.metaTodo.textContent = `${n} task${n === 1 ? "" : "s"}`;
  }
  if (els.metaClock) {
    els.metaClock.textContent = settings.clockFormat === "12" ? "12-hour" : "24-hour";
  }
  if (els.metaDate) els.metaDate.textContent = settings.dateFormat || "long";
  if (els.metaSearch) {
    els.metaSearch.textContent = SEARCH_ENGINES[settings.searchEngine]?.label || "Search";
  }
}

async function renderBookmarks() {
  if (!els.bookmarksRow) return;
  els.bookmarksRow.innerHTML = "";
  if (!settings.showBookmarks) return;
  const items = await loadBookmarkBar(14);
  if (!items.length) {
    els.bookmarksRow.innerHTML = `<span class="extra-meta">No bookmark-bar links</span>`;
    return;
  }
  for (const item of items) {
    const a = document.createElement("a");
    a.className = "bookmark-chip";
    a.href = item.url;
    a.rel = "noopener noreferrer";
    a.title = item.title;
    const img = document.createElement("img");
    img.alt = "";
    img.src = faviconUrl(item.url) || faviconCandidates(item.url)[0] || "";
    const span = document.createElement("span");
    span.textContent = item.title;
    a.append(img, span);
    els.bookmarksRow.appendChild(a);
  }
}

function renderTodos() {
  if (!els.todoList) return;
  els.todoList.innerHTML = "";
  for (const item of settings.todos || []) {
    const li = document.createElement("li");
    if (item.done) li.classList.add("done");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = item.done;
    check.addEventListener("change", async () => {
      const todos = (settings.todos || []).map((t) =>
        t.id === item.id ? { ...t, done: check.checked } : t
      );
      settings = await saveSettings({ todos });
      renderTodos();
      updateSectionMetas();
    });
    const span = document.createElement("span");
    span.textContent = item.text;
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "✕";
    del.addEventListener("click", async () => {
      settings = await saveSettings({
        todos: (settings.todos || []).filter((t) => t.id !== item.id),
      });
      renderTodos();
      updateSectionMetas();
    });
    li.append(check, span, del);
    els.todoList.appendChild(li);
  }
  updateSectionMetas();
}

function renderQuote() {
  if (!els.quoteText) return;
  const q = dailyQuoteFor(new Date());
  els.quoteText.textContent = `“${q.text}”`;
  els.quoteAuthor.textContent = q.author ? `— ${q.author}` : "";
}

async function refreshRss() {
  if (!els.rssList) return;
  els.rssStatus.textContent = "Loading…";
  els.rssList.innerHTML = "";
  try {
    const items = await fetchRssItems(settings.rssFeedUrl, 6);
    els.rssStatus.textContent = items.length ? `${items.length} items` : "Empty feed";
    for (const item of items) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = item.title;
      li.appendChild(a);
      els.rssList.appendChild(li);
    }
  } catch (error) {
    els.rssStatus.textContent = error.message || "RSS failed";
  }
}

async function refreshPrayer() {
  if (!els.prayerList) return;
  els.prayerStatus.textContent = "Loading…";
  els.prayerList.innerHTML = "";
  try {
    const times = await fetchPrayerTimes(
      settings.weatherLat,
      settings.weatherLon,
      Number(settings.prayerMethod) || 20
    );
    els.prayerStatus.textContent = times.date || settings.weatherName || "Today";
    for (const [name, value] of Object.entries(times)) {
      if (name === "date") continue;
      const li = document.createElement("li");
      li.textContent = `${name}: ${value}`;
      els.prayerList.appendChild(li);
    }
  } catch (error) {
    els.prayerStatus.textContent = error.message || "Prayer times failed";
  }
}

async function refreshCurrency() {
  if (!els.currencyList) return;
  els.currencyStatus.textContent = "Loading…";
  els.currencyList.innerHTML = "";
  try {
    const symbols = String(settings.currencySymbols || "IDR,EUR,JPY")
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 6);
    const data = await fetchCurrencyRates(settings.currencyBase || "USD", symbols);
    els.currencyStatus.textContent = `1 ${data.base} · ${data.date || ""}`;
    for (const [sym, rate] of Object.entries(data.rates || {})) {
      const li = document.createElement("li");
      li.textContent = `${sym}: ${Number(rate).toLocaleString(undefined, { maximumFractionDigits: 4 })}`;
      els.currencyList.appendChild(li);
    }
  } catch (error) {
    els.currencyStatus.textContent = error.message || "Rates failed";
  }
}

const pomodoro = createPomodoroController({
  getState: () => settings?.pomodoro || defaultSettings.pomodoro,
  setState: async (next) => {
    settings = await saveSettings({ pomodoro: next });
  },
  onTick: (text, state) => {
    if (els.pomodoroTime) els.pomodoroTime.textContent = text;
    if (els.pomodoroPhase) {
      els.pomodoroPhase.textContent = state.phase === "break" ? "Break" : "Work";
    }
  },
  onPhase: (phase) => {
    showToast(phase === "break" ? "Break time" : "Focus time");
  },
});

async function refreshExtraWidgets() {
  renderQuote();
  renderTodos();
  pomodoro.syncDisplay();
  if (settings.showBookmarks) await renderBookmarks();
  if (settings.showRss && settings.rssFeedUrl) await refreshRss();
  if (settings.showPrayer) await refreshPrayer();
  if (settings.showCurrency) await refreshCurrency();
}

function setAccordion(sectionName, open) {
  document.querySelectorAll(".accordion").forEach((section) => {
    const isTarget = section.dataset.section === sectionName;
    const shouldOpen = open && isTarget;
    section.classList.toggle("open", shouldOpen);
    const head = section.querySelector(".accordion-head");
    const body = section.querySelector(".accordion-body");
    if (head) head.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
    if (body) body.hidden = !shouldOpen;
  });
}

function collapseAllAccordions() {
  setAccordion("", false);
}

function bindAccordion() {
  document.querySelectorAll(".accordion-head").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const section = btn.closest(".accordion");
      const name = section?.dataset.section || "";
      const willOpen = !section.classList.contains("open");
      setAccordion(name, willOpen);
      settings = await saveSettings({ openSettingsSection: willOpen ? name : "" });
      if (willOpen && name === "wallpaper") {
        ensureVideoListRendered().catch(() => {});
      }
    });
  });
}

function hideWatermarkContextMenu() {
  if (!els.watermarkContextMenu) return;
  els.watermarkContextMenu.hidden = true;
}

function hideAllContextMenus() {
  if (els.linkContextMenu) {
    els.linkContextMenu.hidden = true;
  }
  contextLinkId = null;
  hideWatermarkContextMenu();
}

function showWatermarkContextMenu(event) {
  const menu = els.watermarkContextMenu;
  if (!menu) return;
  hideAllContextMenus();
  menu.hidden = false;
  const pad = 8;
  const rect = menu.getBoundingClientRect();
  let x = event.clientX;
  let y = event.clientY;
  if (x + rect.width > window.innerWidth - pad) x = window.innerWidth - rect.width - pad;
  if (y + rect.height > window.innerHeight - pad) y = window.innerHeight - rect.height - pad;
  menu.style.left = `${Math.max(pad, x)}px`;
  menu.style.top = `${Math.max(pad, y)}px`;
}

function runSearch(query) {
  const q = String(query || "").trim();
  if (!q) return;
  const engineCfg = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;
  window.location.assign(engineCfg.url.replace("%s", encodeURIComponent(q)));
}

function hideLinkContextMenu() {
  hideAllContextMenus();
}

async function openQuickLink(link, mode = "same") {
  if (!link?.url) return;
  const next = (settings.links || []).map((item) =>
    item.id === link.id
      ? { ...item, clickCount: (item.clickCount || 0) + 1 }
      : item
  );
  settings = await saveSettings({ links: next });
  if (mode === "tab") {
    window.open(link.url, "_blank", "noopener,noreferrer");
    return;
  }
  if (mode === "window") {
    // Feature string nudges Chrome to open a real window, not another tab.
    const w = Math.min(1280, Math.max(900, window.screen.availWidth - 80));
    const h = Math.min(860, Math.max(640, window.screen.availHeight - 80));
    window.open(link.url, "_blank", `noopener,noreferrer,width=${w},height=${h}`);
    return;
  }
  window.location.assign(link.url);
}

function showLinkContextMenu(event, linkId) {
  hideWatermarkContextMenu();
  contextLinkId = linkId;
  const menu = els.linkContextMenu;
  menu.hidden = false;
  menu.style.left = "0px";
  menu.style.top = "0px";
  const pad = 8;
  const rect = menu.getBoundingClientRect();
  let x = event.clientX;
  let y = event.clientY;
  if (x + rect.width > window.innerWidth - pad) x = window.innerWidth - rect.width - pad;
  if (y + rect.height > window.innerHeight - pad) y = window.innerHeight - rect.height - pad;
  menu.style.left = `${Math.max(pad, x)}px`;
  menu.style.top = `${Math.max(pad, y)}px`;
}

function openLinkEditor(link) {
  editingLinkId = link.id;
  els.linkEditLabel.value = link.title || "";
  els.linkEditUrl.value = link.url || "";
  els.linkEditTitle.textContent = tr("editLink");
  els.linkEditModal.hidden = false;
}

function closeLinkEditor() {
  editingLinkId = null;
  els.linkEditModal.hidden = true;
}

function renderLinks() {
  const links = sortedLinks(settings.links || [], settings.linksSort || "manual");
  els.links.innerHTML = "";
  for (const link of links) {
    const a = document.createElement("a");
    a.className = "link-item";
    a.href = link.url;
    a.rel = "noopener noreferrer";
    const displayName = link.title || siteDisplayName(link.url) || safeHost(link.url);
    a.title = displayName;
    a.dataset.linkId = link.id;

    const icon = document.createElement("div");
    icon.className = "link-icon";
    const letter = document.createElement("span");
    letter.className = "link-icon-letter";
    letter.textContent = (displayName || "?").charAt(0).toUpperCase();
    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    const candidates = faviconCandidates(link.url);
    let candidateIndex = 0;
    const showLetter = () => {
      img.hidden = true;
      letter.hidden = false;
    };
    if (!candidates.length) {
      showLetter();
    } else {
      letter.hidden = true;
      img.src = candidates[0];
      img.addEventListener("error", () => {
        candidateIndex += 1;
        if (candidateIndex < candidates.length) {
          img.src = candidates[candidateIndex];
          return;
        }
        showLetter();
      });
    }
    icon.append(letter, img);

    const label = document.createElement("div");
    label.className = "link-label";
    label.textContent = displayName;

    a.addEventListener("click", async (event) => {
      event.preventDefault();
      await openQuickLink(link, "same");
    });

    a.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      showLinkContextMenu(event, link.id);
    });

    a.append(icon, label);
    els.links.appendChild(a);
  }
}

function safeHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function formatSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(i ? 1 : 0)} ${units[i]}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function revokeThumbUrls() {
  for (const url of thumbUrls.values()) URL.revokeObjectURL(url);
  thumbUrls.clear();
}

function thumbUrlFor(video) {
  if (thumbUrls.has(video.id)) return thumbUrls.get(video.id);
  if (!video.thumbBlob) return "";
  const url = URL.createObjectURL(video.thumbBlob);
  thumbUrls.set(video.id, url);
  return url;
}

async function openPreview(mediaId) {
  const record = await getVideoRecord(mediaId);
  if (!record?.blob) {
    showToast("Media missing");
    return;
  }
  closePreview();
  previewVideoId = mediaId;
  previewObjectUrl = URL.createObjectURL(record.blob);
  els.previewTitle.textContent = record.name;

  if (record.kind === "image") {
    els.previewVideo.hidden = true;
    els.previewImage.hidden = false;
    els.previewImage.src = previewObjectUrl;
  } else {
    els.previewImage.hidden = true;
    els.previewVideo.hidden = false;
    els.previewVideo.src = previewObjectUrl;
    try {
      await els.previewVideo.play();
    } catch {
      // controls remain
    }
  }
  els.previewModal.hidden = false;
}

function closePreview() {
  els.previewVideo.pause();
  els.previewVideo.removeAttribute("src");
  els.previewVideo.load();
  els.previewImage.removeAttribute("src");
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
  previewVideoId = null;
  els.previewModal.hidden = true;
}

function renderPresetGrid() {
  if (!els.presetGrid) return;
  const active = settings?.wallpaperSource === "preset" ? settings.wallpaperPresetId : "";
  els.presetGrid.innerHTML = "";
  for (const preset of WALLPAPER_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `preset-card${preset.id === active ? " active" : ""}`;
    btn.dataset.presetId = preset.id;
    const swatch = document.createElement("div");
    swatch.className = "preset-swatch";
    if (preset.kind === "solid") {
      swatch.style.background = preset.color;
    } else {
      swatch.style.backgroundImage = `url(${chrome.runtime.getURL(preset.src)})`;
    }
    const label = document.createElement("div");
    label.className = "preset-label";
    label.textContent = preset.label;
    btn.append(swatch, label);
    btn.addEventListener("click", async () => {
      try {
        await engine.applyPreset(preset.id);
        settings = await saveSettings({
          wallpaperSource: "preset",
          wallpaperPresetId: preset.id,
          lockedVideoId: null,
          lastVideoId: null,
          lastVideoTime: 0,
        });
        renderPresetGrid();
        if (videoListRendered) await renderVideoList();
        showToast(tr("presetApplied"));
      } catch (error) {
        showToast(error?.message || "Preset failed");
      }
    });
    els.presetGrid.appendChild(btn);
  }
}

async function ensureVideoListRendered() {
  if (videoListRendered) {
    await renderVideoList();
    return;
  }
  videoListRendered = true;
  await renderVideoList();
}

async function renderVideoList() {
  if (!els.videoList) return;
  const videos = await listVideos();
  const currentId = engine.getCurrentId();
  revokeThumbUrls();
  els.videoList.innerHTML = "";
  els.videoList.dataset.count = String(videos.length);
  updateSectionMetas();

  if (!videos.length) {
    const empty = document.createElement("div");
    empty.className = "help";
    empty.textContent = "No media yet. Upload a video or image wallpaper.";
    els.videoList.appendChild(empty);
    return;
  }

  for (const video of videos) {
    if (!video.thumbBlob) {
      ensureVideoThumbnail(video.id)
        .then((thumb) => {
          if (thumb) renderVideoList().catch(() => {});
        })
        .catch(() => {});
    }

    const card = document.createElement("div");
    card.className = "video-card" + (video.id === currentId ? " active" : "");

    const thumbBtn = document.createElement("button");
    thumbBtn.type = "button";
    thumbBtn.className = "video-thumb";
    thumbBtn.title = "Preview";
    const thumbSrc = thumbUrlFor(video);
    if (thumbSrc) {
      const img = document.createElement("img");
      img.alt = "";
      img.src = thumbSrc;
      thumbBtn.appendChild(img);
    } else {
      const fallback = document.createElement("div");
      fallback.className = "thumb-fallback";
      fallback.textContent = video.kind === "image" ? "Image" : "Video";
      thumbBtn.appendChild(fallback);
    }
    const play = document.createElement("div");
    play.className = "thumb-play";
    play.textContent = video.kind === "image" ? "▣" : "▶";
    thumbBtn.appendChild(play);
    thumbBtn.addEventListener("click", () => openPreview(video.id));

    const metaWrap = document.createElement("div");
    metaWrap.className = "item-meta";
    metaWrap.innerHTML = `<strong title="${escapeHtml(video.name)}">${escapeHtml(video.name)}</strong><span>${video.kind === "image" ? "Image" : "Video"} · ${formatSize(video.size)}</span>`;

    const actions = document.createElement("div");
    actions.className = "item-actions";
    actions.style.marginTop = "8px";

    const useBtn = document.createElement("button");
    useBtn.type = "button";
    useBtn.className = "mini-btn";
    useBtn.textContent = "Use";
    useBtn.addEventListener("click", async () => {
      await engine.playId(video.id, { lock: true });
      settings = await getSettings();
      syncSettingsForm();
      showToast("Locked this wallpaper");
      await renderVideoList();
      renderPresetGrid();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "mini-btn danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      await deleteVideo(video.id);
      if (settings.lockedVideoId === video.id || settings.lastVideoId === video.id) {
        settings = await saveSettings({
          lockedVideoId: null,
          lastVideoId: null,
          lastVideoTime: 0,
        });
      }
      await engine.refreshAfterLibraryChange();
      settings = await getSettings();
      await renderVideoList();
      renderPresetGrid();
      showToast("Removed");
    });

    actions.append(useBtn, delBtn);
    const right = document.createElement("div");
    right.append(metaWrap, actions);
    card.append(thumbBtn, right);
    els.videoList.appendChild(card);
  }
}

function renderLinkList() {
  els.linkList.innerHTML = "";
  const manual = (settings.linksSort || "manual") === "manual";
  const links = sortedLinks(settings.links || [], settings.linksSort || "manual");
  if (!links.length) {
    const empty = document.createElement("li");
    empty.innerHTML = `<div class="item-meta"><strong>${escapeHtml(tr("noLinks"))}</strong><span>${escapeHtml(tr("addFrequent"))}</span></div>`;
    els.linkList.appendChild(empty);
    updateSectionMetas();
    return;
  }

  links.forEach((link, index) => {
    const li = document.createElement("li");
    const meta = document.createElement("div");
    meta.className = "item-meta";
    const clicks = link.clickCount ? ` · ${link.clickCount}` : "";
    meta.innerHTML = `<strong>${escapeHtml(link.title || siteDisplayName(link.url) || safeHost(link.url))}</strong><span>${escapeHtml(link.url)}${clicks}</span>`;

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "mini-btn";
    upBtn.textContent = "↑";
    upBtn.disabled = !manual || index === 0;
    upBtn.addEventListener("click", async () => {
      const source = settings.links.slice();
      const from = source.findIndex((l) => l.id === link.id);
      if (from <= 0) return;
      [source[from - 1], source[from]] = [source[from], source[from - 1]];
      settings = await saveSettings({ links: source });
      renderLinks();
      renderLinkList();
    });

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "mini-btn";
    downBtn.textContent = "↓";
    downBtn.disabled = !manual || index === links.length - 1;
    downBtn.addEventListener("click", async () => {
      const source = settings.links.slice();
      const from = source.findIndex((l) => l.id === link.id);
      if (from < 0 || from >= source.length - 1) return;
      [source[from + 1], source[from]] = [source[from], source[from + 1]];
      settings = await saveSettings({ links: source });
      renderLinks();
      renderLinkList();
    });

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "mini-btn";
    editBtn.textContent = tr("edit");
    editBtn.addEventListener("click", () => openLinkEditor(link));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "mini-btn danger";
    delBtn.textContent = tr("delete");
    delBtn.addEventListener("click", async () => {
      const next = settings.links.filter((l) => l.id !== link.id);
      settings = await saveSettings({ links: next });
      renderLinks();
      renderLinkList();
      showToast(tr("linkDeleted"));
    });

    actions.append(upBtn, downBtn, editBtn, delBtn);
    li.append(meta, actions);
    els.linkList.appendChild(li);
  });
  updateSectionMetas();
}

function syncWallpaperForm() {
  const wp = settings.wallpaper;
  els.wpBrightness.value = wp.brightness;
  els.wpContrast.value = wp.contrast;
  els.wpSaturate.value = wp.saturate;
  els.wpBlur.value = wp.blur;
  els.wpOverlay.value = wp.overlay;
  els.wpBrightnessVal.textContent = `${wp.brightness}%`;
  els.wpContrastVal.textContent = `${wp.contrast}%`;
  els.wpSaturateVal.textContent = `${wp.saturate}%`;
  els.wpBlurVal.textContent = `${wp.blur}px`;
  els.wpOverlayVal.textContent = `${wp.overlay}%`;
}

function syncAppearanceForm() {
  els.clockFont.value = settings.clockFont || "sans";
  els.textColor.value = settings.textStyle.color || "#ffffff";
  els.textShadowOpacity.value = settings.textStyle.shadowOpacity;
  els.textShadowBlur.value = settings.textStyle.shadowBlur;
  els.textShadowOpacityVal.textContent = `${settings.textStyle.shadowOpacity}%`;
  els.textShadowBlurVal.textContent = `${settings.textStyle.shadowBlur}px`;
  els.scaleClock.value = settings.scales.clock;
  els.scaleDate.value = settings.scales.date;
  els.scaleWeather.value = settings.scales.weather;
  els.scaleSearch.value = settings.scales.search;
  els.scaleLinks.value = settings.scales.links;
  els.scaleGreeting.value = settings.scales.greeting;
  els.scaleClockVal.textContent = `${settings.scales.clock}%`;
  els.scaleDateVal.textContent = `${settings.scales.date}%`;
  els.scaleWeatherVal.textContent = `${settings.scales.weather}%`;
  els.scaleSearchVal.textContent = `${settings.scales.search}%`;
  els.scaleLinksVal.textContent = `${settings.scales.links}%`;
  els.scaleGreetingVal.textContent = `${settings.scales.greeting}%`;
  const extraScalePairs = [
    ["scaleBookmarks", "bookmarks", "scaleBookmarksVal"],
    ["scaleTodo", "todo", "scaleTodoVal"],
    ["scalePomodoro", "pomodoro", "scalePomodoroVal"],
    ["scaleRss", "rss", "scaleRssVal"],
    ["scalePrayer", "prayer", "scalePrayerVal"],
    ["scaleCurrency", "currency", "scaleCurrencyVal"],
    ["scaleQuote", "quote", "scaleQuoteVal"],
  ];
  for (const [inputId, key, valId] of extraScalePairs) {
    if (!els[inputId]) continue;
    const n = settings.scales?.[key] ?? 100;
    els[inputId].value = n;
    if (els[valId]) els[valId].textContent = `${n}%`;
  }
  const colorPairs = [
    ["colorBookmarks", "bookmarks"],
    ["colorTodo", "todo"],
    ["colorPomodoro", "pomodoro"],
    ["colorRss", "rss"],
    ["colorPrayer", "prayer"],
    ["colorCurrency", "currency"],
    ["colorQuote", "quote"],
  ];
  for (const [inputId, key] of colorPairs) {
    if (!els[inputId]) continue;
    els[inputId].value = settings.widgetColors?.[key] || settings.textStyle?.color || "#ffffff";
  }
  if (els.pomodoroWorkMin) els.pomodoroWorkMin.value = settings.pomodoro?.workMin ?? 25;
  if (els.pomodoroBreakMin) els.pomodoroBreakMin.value = settings.pomodoro?.breakMin ?? 5;
  if (els.rssFeedUrl) els.rssFeedUrl.value = settings.rssFeedUrl || "";
  if (els.prayerMethod) els.prayerMethod.value = String(settings.prayerMethod ?? 20);
  if (els.currencyBase) els.currencyBase.value = settings.currencyBase || "USD";
  if (els.currencySymbols) els.currencySymbols.value = settings.currencySymbols || "IDR,EUR,JPY";
  if (els.linksColumns) {
    els.linksColumns.value = settings.linksColumns ?? 6;
    els.linksGapX.value = settings.linksGapX ?? 8;
    els.linksGapY.value = settings.linksGapY ?? 6;
    els.linksLabelSize.value = settings.linksLabelSize ?? 11;
    els.linksColumnsVal.textContent = String(settings.linksColumns ?? 6);
    els.linksGapXVal.textContent = `${settings.linksGapX ?? 8}px`;
    els.linksGapYVal.textContent = `${settings.linksGapY ?? 6}px`;
    els.linksLabelSizeVal.textContent = `${settings.linksLabelSize ?? 11}px`;
  }
}

function syncSettingsForm() {
  if (els.locale) els.locale.value = settings.locale || "en";
  els.tabTitle.value = settings.tabTitle || "New Tab";
  els.searchEngine.value = settings.searchEngine || "google";
  els.focusBehavior.value = settings.focusBehavior || "hide";
  if (els.autoUpdate) els.autoUpdate.value = settings.autoUpdate || "check";
  els.cycleMode.value = settings.cycleMode;
  els.cycleOrder.value = settings.cycleOrder;
  els.showClock.checked = settings.showClock;
  els.showDate.checked = settings.showDate;
  els.showWeather.checked = settings.showWeather;
  els.showSearch.checked = settings.showSearch;
  els.showLinks.checked = settings.showLinks;
  els.showGreeting.checked = settings.showGreeting;
  if (els.showBookmarks) els.showBookmarks.checked = settings.showBookmarks;
  if (els.showTodo) els.showTodo.checked = settings.showTodo;
  if (els.showPomodoro) els.showPomodoro.checked = settings.showPomodoro;
  if (els.showRss) els.showRss.checked = settings.showRss;
  if (els.showPrayer) els.showPrayer.checked = settings.showPrayer;
  if (els.showCurrency) els.showCurrency.checked = settings.showCurrency;
  if (els.showQuote) els.showQuote.checked = settings.showQuote;
  els.layoutLocked.checked = settings.layoutLocked;
  els.clockFormat.value = settings.clockFormat;
  if (els.dateFormat) els.dateFormat.value = settings.dateFormat || "long";
  if (els.linksSort) els.linksSort.value = settings.linksSort || "manual";
  els.weatherUnit.value = settings.weatherUnit;
  els.weatherQuery.value = settings.weatherQuery || settings.weatherName || "";
  els.weatherStatus.textContent = settings.weatherName
    ? tr("usingCity", { name: settings.weatherName })
    : tr("noCity");
  els.greetingName.value = settings.greetingName || "";
  els.greetingMode.value = settings.greetingMode || "auto";
  els.customQuote.value = settings.customQuote || "";
  els.quietEnabled.checked = Boolean(settings.quietHours.enabled);
  els.quietStart.value = settings.quietHours.start || "22:00";
  els.quietEnd.value = settings.quietHours.end || "07:00";
  els.quietDim.value = settings.quietHours.dimPercent || 35;
  els.quietDimVal.textContent = `${settings.quietHours.dimPercent || 35}%`;
  syncWallpaperForm();
  syncAppearanceForm();
  applyUiLanguage();
  applyWatermark();
  updateSectionMetas();
}

async function refreshWeather() {
  if (!settings.showWeather) {
    els.widgets.weather.hidden = true;
    els.minWeather.textContent = "";
    return;
  }
  els.widgets.weather.hidden = false;
  if (settings.weatherLat == null || settings.weatherLon == null) {
    els.weatherIcon.textContent = "📍";
    els.weatherTemp.textContent = tr("setCity");
    els.weatherPlace.textContent = "";
    els.minWeather.textContent = tr("setCity");
    return;
  }

  try {
    const data = await fetchWeather({
      lat: settings.weatherLat,
      lon: settings.weatherLon,
      unit: settings.weatherUnit,
    });
    els.weatherIcon.textContent = data.icon;
    els.weatherTemp.textContent = `${Math.round(data.temp)}${data.unitLabel}`;
    els.weatherPlace.textContent = settings.weatherName || "";
    els.minWeather.textContent = `${data.icon} ${Math.round(data.temp)}${data.unitLabel}`;
  } catch {
    els.weatherIcon.textContent = "⚠️";
    els.weatherTemp.textContent = tr("weatherUnavailable");
    els.weatherPlace.textContent = "";
    els.minWeather.textContent = tr("weatherUnavailable");
  }
}

function openSettings() {
  els.settings.hidden = false;
  els.settings.setAttribute("aria-hidden", "false");
  syncSettingsForm();
  collapseAllAccordions();
  renderPresetGrid();
  renderLinkList();
}

async function closeSettings() {
  els.settings.hidden = true;
  els.settings.setAttribute("aria-hidden", "true");
  collapseAllAccordions();
  settings = await saveSettings({ openSettingsSection: "" });
}

async function patchSettings(partial) {
  settings = await saveSettings(partial);
  applyTabTitle();
  applySearchEngine();
  applyWallpaperLook();
  applyAppearance();
  applyLayoutVisibility();
  applyWatermark();
  applyUpdateBadge();
  if ("locale" in partial) applyUiLanguage();
  layout.applyPositions(settings);
  layout.applyLockState(settings);
  updateClock();
  renderLinks();
  updateSectionMetas();
  syncFocusPresentation();
  if ("showWeather" in partial || "weatherUnit" in partial || "weatherLat" in partial) {
    await refreshWeather();
  }
  if ("linksSort" in partial || "linksColumns" in partial || "linksGapX" in partial || "linksGapY" in partial || "linksLabelSize" in partial) {
    renderLinkList();
  }
  return settings;
}

async function applyWeatherPlace(place, query) {
  settings = await saveSettings({
    weatherQuery: query,
    weatherName: place.name,
    weatherLat: place.lat,
    weatherLon: place.lon,
  });
  weatherCandidates = [];
  lastWeatherSearchQuery = "";
  if (els.weatherPickWrap) els.weatherPickWrap.hidden = true;
  syncSettingsForm();
  await refreshWeather();
  if (settings.showPrayer) await refreshPrayer();
  showToast(tr("weatherSet"));
}

function fillWeatherPick(places) {
  weatherCandidates = places;
  els.weatherPick.innerHTML = "";
  places.forEach((place, index) => {
    const opt = document.createElement("option");
    opt.value = String(index);
    opt.textContent = place.name;
    els.weatherPick.appendChild(opt);
  });
  els.weatherPickWrap.hidden = places.length <= 1;
  if (places.length > 1) {
    els.weatherStatus.textContent = tr("pickCity");
  }
}

async function patchNested(group, key, value) {
  const nextGroup = { ...settings[group], [key]: value };
  settings = await saveSettings({ [group]: nextGroup });
  if (group === "wallpaper" || group === "quietHours") applyWallpaperLook();
  if (group === "textStyle" || group === "scales" || group === "widgetColors") applyAppearance();
  if (group === "quietHours") updateSectionMetas();
  return settings;
}

function bindEvents() {
  layout.bind();
  bindAccordion();

  document.addEventListener("fullscreenchange", () => {
    syncFocusPresentation();
  });
  // F11 toggles browser fullscreen via resize, not fullscreenchange.
  window.addEventListener("resize", () => {
    if (focusMode) syncFocusPresentation();
  });

  els.watermark?.addEventListener("click", (event) => {
    event.preventDefault();
    hideAllContextMenus();
    if (!els.settings.hidden) return;
    toggleFocus();
  });
  els.watermark?.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    showWatermarkContextMenu(event);
  });
  els.watermarkContextMenu?.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    hideWatermarkContextMenu();
    if (btn.dataset.action === "open-github") {
      window.open("https://github.com/Dark-StarFace", "_blank", "noopener,noreferrer");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (autoInstallCounting) {
        cancelAutoInstallCountdown();
        return;
      }
      if (!els.linkEditModal.hidden) {
        closeLinkEditor();
        return;
      }
      if (!els.linkContextMenu.hidden || !els.watermarkContextMenu?.hidden) {
        hideAllContextMenus();
        return;
      }
      if (!els.previewModal.hidden) {
        closePreview();
        return;
      }
      if (!els.settings.hidden) {
        closeSettings();
        return;
      }
      if (focusMode) exitFocus();
    }
  });

  document.addEventListener("click", (event) => {
    const inLink = event.target.closest("#linkContextMenu");
    const inWm = event.target.closest("#watermarkContextMenu");
    const onWm = event.target.closest("#watermark");
    if ((!els.linkContextMenu.hidden || !els.watermarkContextMenu?.hidden) && !inLink && !inWm && !onWm) {
      hideAllContextMenus();
    }
  });

  els.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    runSearch(els.searchInput.value);
  });

  els.lensBtn?.addEventListener("click", () => {
    const engineCfg = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;
    if (!engineCfg.lensUrl) return;
    window.open(engineCfg.lensUrl, "_blank", "noopener,noreferrer");
  });

  els.linkContextMenu?.addEventListener("click", async (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn || !contextLinkId) return;
    const action = btn.dataset.action;
    const link = (settings.links || []).find((l) => l.id === contextLinkId);
    hideLinkContextMenu();
    if (!link) return;
    if (action === "open-tab") {
      await openQuickLink(link, "tab");
      return;
    }
    if (action === "open-window") {
      await openQuickLink(link, "window");
      return;
    }
    if (action === "edit") {
      openLinkEditor(link);
      return;
    }
    if (action === "delete") {
      settings = await saveSettings({
        links: settings.links.filter((l) => l.id !== link.id),
      });
      renderLinks();
      renderLinkList();
      showToast(tr("linkDeleted"));
    }
  });

  els.linkEditClose?.addEventListener("click", closeLinkEditor);
  els.linkEditCancel?.addEventListener("click", closeLinkEditor);
  els.linkEditModal?.addEventListener("click", (event) => {
    if (event.target === els.linkEditModal) closeLinkEditor();
  });
  els.linkEditSave?.addEventListener("click", async () => {
    if (!editingLinkId) return;
    const url = normalizeUrl(els.linkEditUrl.value);
    if (!url) {
      showToast(tr("onlyHttp"));
      return;
    }
    const title = els.linkEditLabel.value.trim();
    settings = await saveSettings({
      links: settings.links.map((l) =>
        l.id === editingLinkId ? { ...l, title, url } : l
      ),
    });
    closeLinkEditor();
    renderLinks();
    renderLinkList();
    showToast(tr("linkUpdated"));
  });

  els.settingsBtn.addEventListener("click", openSettings);
  els.settingsClose.addEventListener("click", closeSettings);
  els.settings.addEventListener("click", (event) => {
    if (event.target === els.settings) closeSettings();
  });

  els.previewClose.addEventListener("click", closePreview);
  els.previewModal.addEventListener("click", (event) => {
    if (event.target === els.previewModal) closePreview();
  });
  els.previewUseBtn.addEventListener("click", async () => {
    if (!previewVideoId) return;
    const id = previewVideoId;
    closePreview();
    await engine.playId(id, { lock: true });
    settings = await getSettings();
    syncSettingsForm();
    videoListRendered = true;
    await renderVideoList();
    renderPresetGrid();
    showToast("Locked this wallpaper");
  });

  els.locale?.addEventListener("change", async () => {
    await patchSettings({ locale: els.locale.value });
    syncSettingsForm();
    renderLinkList();
    await refreshWeather();
    showToast(els.locale.value === "id" ? "Bahasa: Indonesia" : "Language: English");
  });
  els.tabTitle.addEventListener("change", async () => {
    await patchSettings({ tabTitle: els.tabTitle.value.trim() || "New Tab" });
    showToast("Tab title saved");
  });
  els.searchEngine.addEventListener("change", async () => {
    await patchSettings({ searchEngine: els.searchEngine.value });
    showToast("Search engine saved");
  });
  els.focusBehavior.addEventListener("change", async () => {
    await patchSettings({ focusBehavior: els.focusBehavior.value });
    syncFocusPresentation();
    showToast("Focus behavior saved");
  });
  els.autoUpdate?.addEventListener("change", async () => {
    await patchSettings({ autoUpdate: els.autoUpdate.value });
    showToast(
      els.autoUpdate.value === "install"
        ? "Auto-install on"
        : els.autoUpdate.value === "off"
          ? "Auto-update off"
          : "Auto-check on"
    );
  });

  els.exportBtn.addEventListener("click", () => {
    const payload = exportableSettings(settings);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `darkportal-settings-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Settings exported");
  });

  els.checkUpdateBtn.addEventListener("click", () => {
    runUpdateCheck({ silent: false });
  });
  els.applyUpdateBtn.addEventListener("click", () => {
    runApplyUpdate();
  });
  els.openUpdateBtn.addEventListener("click", () => {
    if (!pendingPageUrl) return;
    window.open(pendingPageUrl, "_blank", "noopener,noreferrer");
  });

  els.importInput.addEventListener("change", async () => {
    const file = els.importInput.files?.[0];
    els.importInput.value = "";
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      const imported = raw.settings || raw;
      if (!imported || typeof imported !== "object") throw new Error("Invalid file");
      const {
        lastVideoId,
        lockedVideoId,
        lastVideoTime,
        ...safe
      } = imported;
      const droppedLinks = countDroppedLinks(safe.links);
      settings = await saveSettings({
        ...safe,
        lastVideoId: settings.lastVideoId,
        lockedVideoId: settings.lockedVideoId,
        lastVideoTime: settings.lastVideoTime,
      });
      applyTabTitle();
      applySearchEngine();
      applyWallpaperLook();
      lastQuietActive = inQuietHours(settings.quietHours);
      applyAppearance();
      applyLayoutVisibility();
      layout.applyPositions(settings);
      layout.applyLockState(settings);
      syncSettingsForm();
      renderLinks();
      await refreshWeather();
      if (droppedLinks > 0) {
        showToast(`Settings imported · ${droppedLinks} unsafe link(s) removed`);
      } else {
        showToast("Settings imported");
      }
    } catch {
      showToast("Import failed");
    }
  });

  els.videoUpload.addEventListener("change", async () => {
    const file = els.videoUpload.files?.[0];
    els.videoUpload.value = "";
    if (!file) return;
    try {
      showToast("Uploading...");
      const meta = await addMedia(file);
      const videos = await listVideos();
      if (videos.length === 1) await engine.playId(meta.id, { lock: true });
      else await engine.refreshAfterLibraryChange();
      settings = await getSettings();
      syncSettingsForm();
      setAccordion("wallpaper", true);
      videoListRendered = true;
      await renderVideoList();
      renderPresetGrid();
      showToast("Media added");
    } catch (error) {
      showToast(error.message || "Upload failed");
    }
  });

  els.cycleMode.addEventListener("change", async () => {
    await patchSettings({ cycleMode: els.cycleMode.value });
  });
  els.cycleOrder.addEventListener("change", async () => {
    await patchSettings({ cycleOrder: els.cycleOrder.value });
  });
  els.clockFormat.addEventListener("change", async () => {
    await patchSettings({ clockFormat: els.clockFormat.value });
  });
  els.dateFormat?.addEventListener("change", async () => {
    await patchSettings({ dateFormat: els.dateFormat.value });
  });
  els.weatherUnit.addEventListener("change", async () => {
    await patchSettings({ weatherUnit: els.weatherUnit.value });
  });
  els.clockFont.addEventListener("change", async () => {
    await patchSettings({ clockFont: els.clockFont.value });
  });
  els.linksSort?.addEventListener("change", async () => {
    await patchSettings({ linksSort: els.linksSort.value });
  });

  for (const [id, key, suffix] of [
    ["linksColumns", "linksColumns", ""],
    ["linksGapX", "linksGapX", "px"],
    ["linksGapY", "linksGapY", "px"],
    ["linksLabelSize", "linksLabelSize", "px"],
  ]) {
    if (!els[id]) continue;
    els[id].addEventListener("input", () => {
      const value = Number(els[id].value);
      settings = { ...settings, [key]: value };
      els[`${id}Val`].textContent = suffix ? `${value}${suffix}` : String(value);
      applyAppearance();
    });
    els[id].addEventListener("change", async () => {
      await patchSettings({ [key]: Number(els[id].value) });
      syncAppearanceForm();
    });
  }
  els.greetingMode.addEventListener("change", async () => {
    await patchSettings({ greetingMode: els.greetingMode.value });
  });
  els.greetingName.addEventListener("change", async () => {
    await patchSettings({ greetingName: els.greetingName.value.trim() });
  });
  els.customQuote.addEventListener("change", async () => {
    await patchSettings({ customQuote: els.customQuote.value.trim() });
  });

  for (const [id, key] of [
    ["showClock", "showClock"],
    ["showDate", "showDate"],
    ["showWeather", "showWeather"],
    ["showSearch", "showSearch"],
    ["showLinks", "showLinks"],
    ["showGreeting", "showGreeting"],
    ["showBookmarks", "showBookmarks"],
    ["showTodo", "showTodo"],
    ["showPomodoro", "showPomodoro"],
    ["showRss", "showRss"],
    ["showPrayer", "showPrayer"],
    ["showCurrency", "showCurrency"],
    ["showQuote", "showQuote"],
  ]) {
    els[id]?.addEventListener("change", async () => {
      await patchSettings({ [key]: els[id].checked });
      await refreshExtraWidgets();
    });
  }

  els.todoForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = els.todoInput.value.trim();
    if (!text) return;
    settings = await saveSettings({
      todos: [...(settings.todos || []), { id: crypto.randomUUID(), text, done: false }],
    });
    els.todoInput.value = "";
    renderTodos();
  });

  els.pomodoroStart?.addEventListener("click", () => pomodoro.start());
  els.pomodoroPause?.addEventListener("click", () => pomodoro.pause());
  els.pomodoroReset?.addEventListener("click", () => pomodoro.reset());
  els.pomodoroWorkMin?.addEventListener("change", async () => {
    settings = await saveSettings({
      pomodoro: {
        ...settings.pomodoro,
        workMin: Math.min(90, Math.max(1, Number(els.pomodoroWorkMin.value) || 25)),
        running: false,
        endsAt: 0,
        leftMs: null,
      },
    });
    pomodoro.syncDisplay();
  });
  els.pomodoroBreakMin?.addEventListener("change", async () => {
    settings = await saveSettings({
      pomodoro: {
        ...settings.pomodoro,
        breakMin: Math.min(30, Math.max(1, Number(els.pomodoroBreakMin.value) || 5)),
        running: false,
        endsAt: 0,
        leftMs: null,
      },
    });
    pomodoro.syncDisplay();
  });

  els.rssFeedUrl?.addEventListener("change", async () => {
    await patchSettings({ rssFeedUrl: els.rssFeedUrl.value.trim() });
    await refreshRss();
  });
  els.rssRefreshBtn?.addEventListener("click", () => refreshRss());
  els.prayerMethod?.addEventListener("change", async () => {
    await patchSettings({ prayerMethod: Number(els.prayerMethod.value) || 20 });
    await refreshPrayer();
  });
  els.prayerRefreshBtn?.addEventListener("click", () => refreshPrayer());
  els.currencyBase?.addEventListener("change", async () => {
    await patchSettings({ currencyBase: els.currencyBase.value });
    await refreshCurrency();
  });
  els.currencySymbols?.addEventListener("change", async () => {
    await patchSettings({ currencySymbols: els.currencySymbols.value.trim() });
    await refreshCurrency();
  });
  els.currencyRefreshBtn?.addEventListener("click", () => refreshCurrency());

  for (const [inputId, key] of [
    ["colorBookmarks", "bookmarks"],
    ["colorTodo", "todo"],
    ["colorPomodoro", "pomodoro"],
    ["colorRss", "rss"],
    ["colorPrayer", "prayer"],
    ["colorCurrency", "currency"],
    ["colorQuote", "quote"],
  ]) {
    els[inputId]?.addEventListener("input", async () => {
      settings = await saveSettings({
        widgetColors: { ...settings.widgetColors, [key]: els[inputId].value },
      });
      applyExtraWidgetColors();
    });
  }

  els.layoutLocked.addEventListener("change", async () => {
    await patchSettings({ layoutLocked: els.layoutLocked.checked });
    showToast(els.layoutLocked.checked ? "Layout locked" : "Layout unlocked");
  });
  els.resetLayoutBtn.addEventListener("click", async () => {
    settings = await layout.resetPositions();
    syncSettingsForm();
  });

  const wallpaperMap = [
    ["wpBrightness", "brightness"],
    ["wpContrast", "contrast"],
    ["wpSaturate", "saturate"],
    ["wpBlur", "blur"],
    ["wpOverlay", "overlay"],
  ];
  for (const [id, key] of wallpaperMap) {
    els[id].addEventListener("input", () => {
      settings = {
        ...settings,
        wallpaper: { ...settings.wallpaper, [key]: Number(els[id].value) },
      };
      applyWallpaperLook();
      syncWallpaperForm();
    });
    els[id].addEventListener("change", async () => {
      await patchNested("wallpaper", key, Number(els[id].value));
      syncWallpaperForm();
    });
  }

  els.wpResetBtn.addEventListener("click", async () => {
    settings = await saveSettings({ wallpaper: { ...defaultSettings.wallpaper } });
    applyWallpaperLook();
    syncWallpaperForm();
    showToast("Wallpaper look reset");
  });

  els.quietEnabled.addEventListener("change", async () => {
    await patchNested("quietHours", "enabled", els.quietEnabled.checked);
    syncSettingsForm();
  });
  els.quietStart.addEventListener("change", async () => {
    await patchNested("quietHours", "start", els.quietStart.value || "22:00");
  });
  els.quietEnd.addEventListener("change", async () => {
    await patchNested("quietHours", "end", els.quietEnd.value || "07:00");
  });
  els.quietDim.addEventListener("input", () => {
    els.quietDimVal.textContent = `${els.quietDim.value}%`;
    settings = {
      ...settings,
      quietHours: { ...settings.quietHours, dimPercent: Number(els.quietDim.value) },
    };
    applyWallpaperLook();
  });
  els.quietDim.addEventListener("change", async () => {
    await patchNested("quietHours", "dimPercent", Number(els.quietDim.value));
    syncSettingsForm();
  });

  els.textColor.addEventListener("input", () => {
    settings = {
      ...settings,
      textStyle: { ...settings.textStyle, color: els.textColor.value },
    };
    applyAppearance();
  });
  els.textColor.addEventListener("change", async () => {
    await patchNested("textStyle", "color", els.textColor.value);
  });

  for (const [id, key, suffix] of [
    ["textShadowOpacity", "shadowOpacity", "%"],
    ["textShadowBlur", "shadowBlur", "px"],
  ]) {
    els[id].addEventListener("input", () => {
      settings = {
        ...settings,
        textStyle: { ...settings.textStyle, [key]: Number(els[id].value) },
      };
      els[`${id}Val`].textContent = `${els[id].value}${suffix}`;
      applyAppearance();
    });
    els[id].addEventListener("change", async () => {
      await patchNested("textStyle", key, Number(els[id].value));
      syncAppearanceForm();
    });
  }

  for (const [id, key] of [
    ["scaleClock", "clock"],
    ["scaleDate", "date"],
    ["scaleWeather", "weather"],
    ["scaleSearch", "search"],
    ["scaleLinks", "links"],
    ["scaleGreeting", "greeting"],
    ["scaleBookmarks", "bookmarks"],
    ["scaleTodo", "todo"],
    ["scalePomodoro", "pomodoro"],
    ["scaleRss", "rss"],
    ["scalePrayer", "prayer"],
    ["scaleCurrency", "currency"],
    ["scaleQuote", "quote"],
  ]) {
    els[id]?.addEventListener("input", () => {
      settings = {
        ...settings,
        scales: { ...settings.scales, [key]: Number(els[id].value) },
      };
      if (els[`${id}Val`]) els[`${id}Val`].textContent = `${els[id].value}%`;
      applyAppearance();
    });
    els[id]?.addEventListener("change", async () => {
      await patchNested("scales", key, Number(els[id].value));
      syncAppearanceForm();
    });
  }

  els.weatherSearchBtn.addEventListener("click", async () => {
    try {
      const query = els.weatherQuery.value.trim();
      if (
        !els.weatherPickWrap.hidden &&
        weatherCandidates.length &&
        query === lastWeatherSearchQuery
      ) {
        const place = weatherCandidates[Number(els.weatherPick.value)];
        if (place) {
          await applyWeatherPlace(place, query);
          return;
        }
      }
      const places = await geocodeCity(query, {
        count: 8,
        language: locale(),
      });
      lastWeatherSearchQuery = query;
      fillWeatherPick(places);
      if (places.length === 1) {
        await applyWeatherPlace(places[0], query);
      }
    } catch (error) {
      weatherCandidates = [];
      lastWeatherSearchQuery = "";
      els.weatherPickWrap.hidden = true;
      const msg = error.message || tr("cityLookupFailed");
      els.weatherStatus.textContent = msg === "Enter a city name"
        ? tr("enterCity")
        : msg === "City not found"
          ? tr("cityNotFound")
          : tr("cityLookupFailed");
      showToast(els.weatherStatus.textContent);
    }
  });

  els.weatherPick?.addEventListener("change", async () => {
    const place = weatherCandidates[Number(els.weatherPick.value)];
    if (!place) return;
    await applyWeatherPlace(place, els.weatherQuery.value.trim());
  });

  els.linkAddBtn.addEventListener("click", async () => {
    const url = normalizeUrl(els.linkUrl.value);
    if (!url) {
      showToast(tr("onlyHttp"));
      return;
    }
    const typed = els.linkTitle.value.trim();
    const title = typed || siteDisplayName(url) || safeHost(url);
    // Read fresh list so rapid adds / other tabs cannot clobber links.
    const latest = await getSettings();
    settings = await saveSettings({
      links: [
        ...(latest.links || []),
        { id: crypto.randomUUID(), title, url, clickCount: 0 },
      ],
    });
    els.linkTitle.value = "";
    els.linkUrl.value = "";
    renderLinks();
    renderLinkList();
    showToast(tr("linkAdded"));
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.settings) return;
    getSettings().then(async (next) => {
      settings = next;
      applyLayoutVisibility();
      applyAppearance();
      renderLinks();
      renderLinkList();
      updateSectionMetas();
      await refreshExtraWidgets();
    }).catch(() => {});
  });
}

async function init() {
  settings = await getSettings();
  applyTabTitle();
  applySearchEngine();
  lastQuietActive = inQuietHours(settings.quietHours);
  applyWallpaperLook();
  applyAppearance();
  applyLayoutVisibility();
  applyWatermark();
  applyUpdateBadge();
  applyUiLanguage();
  layout.applyPositions(settings);
  layout.applyLockState(settings);
  updateClock();
  setInterval(updateClock, 1000);
  renderLinks();
  bindEvents();
  syncSettingsForm();
  renderPresetGrid();
  setUpdateStatus(`Current v${localVersion()}`);

  await engine.boot();
  settings = await getSettings();
  renderLinks();
  renderPresetGrid();
  applyUpdateBadge();
  await refreshWeather();
  renderLinkList();
  await refreshExtraWidgets().catch(() => {});
  await noteUpdateApplyResult().catch(() => {});
  maybeSilentUpdateCheck().catch(() => {});
}

init().catch((error) => {
  console.error(error);
  showToast("DarkPortal failed to start");
});
