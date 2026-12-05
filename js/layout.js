import { defaultSettings, saveSettings } from "./storage.js";

const WIDGET_IDS = [
  "clock",
  "date",
  "weather",
  "search",
  "links",
  "greeting",
  "bookmarks",
  "todo",
  "pomodoro",
  "rss",
  "prayer",
  "currency",
  "quote",
];
const PAGE_GUIDES = [25, 50, 75];
const SNAP_THRESHOLD_PCT = 1.15;

export function createLayoutController({ getSettings, setSettings, onToast }) {
  let drag = null;
  const guidesRoot = document.getElementById("snapGuides");

  function widgetEl(id) {
    return document.getElementById(`widget-${id}`);
  }

  function applyPositions(settings) {
    for (const id of WIDGET_IDS) {
      const el = widgetEl(id);
      if (!el) continue;
      const pos = settings.positions?.[id] || defaultSettings.positions[id];
      el.style.left = `${pos.x}%`;
      el.style.top = `${pos.y}%`;
    }
  }

  function applyLockState(settings) {
    document.body.classList.toggle("layout-unlocked", !settings.layoutLocked);
    if (settings.layoutLocked) clearGuides();
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function clearGuides() {
    document.body.classList.remove("dragging-widget");
    if (!guidesRoot) return;
    guidesRoot.innerHTML = "";
  }

  function showGuides(activeX, activeY) {
    if (!guidesRoot) return;
    document.body.classList.add("dragging-widget");
    guidesRoot.innerHTML = "";

    const xTargets = new Set(PAGE_GUIDES);
    const yTargets = new Set(PAGE_GUIDES);
    if (activeX != null) xTargets.add(activeX);
    if (activeY != null) yTargets.add(activeY);

    for (const x of xTargets) {
      const line = document.createElement("div");
      line.className = "snap-guide vertical" + (activeX === x ? " active" : "");
      line.style.left = `${x}%`;
      guidesRoot.appendChild(line);
    }
    for (const y of yTargets) {
      const line = document.createElement("div");
      line.className = "snap-guide horizontal" + (activeY === y ? " active" : "");
      line.style.top = `${y}%`;
      guidesRoot.appendChild(line);
    }
  }

  function otherWidgetCenters(excludeId) {
    const xs = [];
    const ys = [];
    const settings = getSettings();
    for (const id of WIDGET_IDS) {
      if (id === excludeId) continue;
      const el = widgetEl(id);
      if (!el || el.hidden) continue;
      const pos = settings.positions?.[id];
      if (!pos) continue;
      xs.push(pos.x);
      ys.push(pos.y);
    }
    return { xs, ys };
  }

  function snapAxis(value, targets) {
    let best = value;
    let snapped = null;
    let bestDist = SNAP_THRESHOLD_PCT;
    for (const target of targets) {
      const dist = Math.abs(value - target);
      if (dist <= bestDist) {
        bestDist = dist;
        best = target;
        snapped = target;
      }
    }
    return { value: best, snapped };
  }

  function onPointerDown(event) {
    const settings = getSettings();
    if (settings.layoutLocked) return;
    if (event.button !== 0) return;

    const widget = event.target.closest("[data-widget]");
    if (!widget) return;

    // Allow typing/using search & clicking links when unlocked,
    // but start drag from the widget chrome / empty padding.
    if (event.target.closest("a, input, button, select, textarea")) return;

    event.preventDefault();
    const id = widget.dataset.widget;
    const rect = widget.getBoundingClientRect();
    drag = {
      id,
      widget,
      offsetX: event.clientX - (rect.left + rect.width / 2),
      offsetY: event.clientY - (rect.top + rect.height / 2),
    };
    widget.classList.add("dragging");
    widget.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (!drag) return;

    let x = clamp(((event.clientX - drag.offsetX) / window.innerWidth) * 100, 4, 96);
    let y = clamp(((event.clientY - drag.offsetY) / window.innerHeight) * 100, 4, 96);

    const others = otherWidgetCenters(drag.id);
    const snapX = snapAxis(x, [...PAGE_GUIDES, ...others.xs]);
    const snapY = snapAxis(y, [...PAGE_GUIDES, ...others.ys]);
    x = snapX.value;
    y = snapY.value;

    drag.widget.style.left = `${x}%`;
    drag.widget.style.top = `${y}%`;
    drag.x = x;
    drag.y = y;

    showGuides(snapX.snapped, snapY.snapped);
  }

  async function onPointerUp() {
    if (!drag) return;
    const { id, widget, x, y } = drag;
    widget.classList.remove("dragging");
    drag = null;
    clearGuides();
    if (x == null || y == null) return;

    const settings = getSettings();
    const positions = {
      ...settings.positions,
      [id]: { x, y },
    };
    const next = await saveSettings({ positions });
    setSettings(next);
  }

  async function resetPositions() {
    const next = await saveSettings({ positions: { ...defaultSettings.positions } });
    setSettings(next);
    applyPositions(next);
    onToast?.("Positions reset");
    return next;
  }

  function bind() {
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
  }

  return {
    bind,
    applyPositions,
    applyLockState,
    resetPositions,
    widgetIds: WIDGET_IDS,
  };
}
