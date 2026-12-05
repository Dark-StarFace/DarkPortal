/**
 * Phase B widgets: bookmarks, todo, pomodoro, RSS, prayer, currency, quote.
 */

const QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Stay hungry. Stay foolish.", author: "Stewart Brand" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Dream big. Start small. Act now.", author: "Robin Sharma" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Well begun is half done.", author: "Aristotle" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "Less, but better.", author: "Dieter Rams" },
  { text: "Be yourself; everyone else is already taken.", author: "Oscar Wilde" },
  { text: "Quiet the noise. Protect the craft.", author: "DarkPortal" },
];

function dayIndex(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  return Math.floor(diff / 86400000);
}

export function dailyQuoteFor(date = new Date()) {
  return QUOTES[dayIndex(date) % QUOTES.length];
}

export async function loadBookmarkBar(limit = 12) {
  if (!chrome?.bookmarks?.getChildren) return [];
  try {
    const barId = "1"; // Chrome bookmark bar
    const children = await chrome.bookmarks.getChildren(barId);
    return children
      .filter((n) => n.url && /^https?:/i.test(n.url))
      .slice(0, limit)
      .map((n) => ({ id: n.id, title: n.title || n.url, url: n.url }));
  } catch {
    return [];
  }
}

export async function fetchPrayerTimes(lat, lon, method = 20) {
  if (lat == null || lon == null || Number.isNaN(Number(lat)) || Number.isNaN(Number(lon))) {
    throw new Error("Set a weather city first (location required)");
  }
  const url =
    `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}&method=${encodeURIComponent(method)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Prayer times unavailable");
  const data = await res.json();
  const t = data?.data?.timings;
  if (!t) throw new Error("Prayer times unavailable");
  return {
    Fajr: t.Fajr,
    Dhuhr: t.Dhuhr,
    Asr: t.Asr,
    Maghrib: t.Maghrib,
    Isha: t.Isha,
    date: data?.data?.date?.readable || "",
  };
}

export async function fetchCurrencyRates(base = "USD", symbols = ["IDR", "EUR", "JPY"]) {
  const list = symbols.filter(Boolean).join(",");
  const url = `https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}&to=${encodeURIComponent(list)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Currency rates unavailable");
  const data = await res.json();
  return { base: data.base, date: data.date, rates: data.rates || {} };
}

export async function fetchRssItems(feedUrl, limit = 5) {
  const raw = String(feedUrl || "").trim();
  if (!raw) throw new Error("Add an RSS feed URL");
  const res = await fetch(raw);
  if (!res.ok) throw new Error(`RSS fetch failed (${res.status})`);
  const text = await res.text();
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Invalid RSS/Atom feed");
  const items = [...doc.querySelectorAll("item, entry")].slice(0, limit).map((node) => {
    const title = (node.querySelector("title")?.textContent || "Untitled").trim();
    const link =
      node.querySelector("link")?.getAttribute("href") ||
      node.querySelector("link")?.textContent ||
      node.querySelector("guid")?.textContent ||
      "";
    return { title, url: String(link || "").trim() };
  });
  return items.filter((i) => i.url);
}

export function createPomodoroController({ getState, setState, onTick, onPhase }) {
  let timer = null;

  function clear() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function phaseMs(state) {
    const mins = state?.phase === "break" ? state.breakMin : state.workMin;
    return Math.max(60_000, (Number(mins) || 25) * 60 * 1000);
  }

  function remainingMs(state) {
    if (state?.running && state.endsAt) return Math.max(0, state.endsAt - Date.now());
    if (state?.leftMs != null) return Math.max(0, state.leftMs);
    return phaseMs(state);
  }

  function format(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  async function persist(patch) {
    const next = { ...getState(), ...patch };
    await setState(next);
    onTick?.(format(remainingMs(next)), next);
    return next;
  }

  function arm() {
    clear();
    timer = setInterval(async () => {
      const cur = getState();
      const left = remainingMs(cur);
      onTick?.(format(left), cur);
      if (left <= 0) {
        clear();
        const nextPhase = cur.phase === "work" ? "break" : "work";
        await persist({
          running: false,
          endsAt: 0,
          leftMs: null,
          phase: nextPhase,
        });
        onPhase?.(nextPhase);
      }
    }, 250);
  }

  async function start() {
    const state = getState();
    const left = state.leftMs != null ? state.leftMs : phaseMs(state);
    await persist({ running: true, endsAt: Date.now() + left, leftMs: null });
    arm();
  }

  async function pause() {
    const state = getState();
    if (!state.running) return state;
    const left = remainingMs(state);
    clear();
    return persist({ running: false, endsAt: 0, leftMs: left });
  }

  async function reset() {
    clear();
    return persist({ running: false, endsAt: 0, leftMs: null, phase: "work" });
  }

  function syncDisplay() {
    const state = getState();
    onTick?.(format(remainingMs(state)), state);
    if (state.running && state.endsAt > Date.now()) arm();
  }

  return { start, pause, reset, syncDisplay, clear, format, remainingMs };
}
