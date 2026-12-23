import { monday, today } from "./day";

// Counts what gets used, as totals only. Nothing sent from here says who the visitor is:
// this browser remembers the date of its last visit, and sends just "first visit today", "new" and so on.
const LAST_VISIT = "rainbow-visit";
const DO_NOT_COUNT = "rainbow-do-not-count";
const WAIT = 15000;
const MOST = 40;

let waiting = [];
let timer = 0;

export function count(kind, id) {
  if (typeof window === "undefined" || navigator.webdriver) return;
  try { if (localStorage.getItem(DO_NOT_COUNT)) return; } catch { /* Storage is off: still count. */ }
  waiting.push([kind, id]);
  if (waiting.length >= MOST) send();
  else if (!timer) timer = setTimeout(send, WAIT);
}

export function countVisit() {
  const day = today();
  let last = null;
  try {
    last = localStorage.getItem(LAST_VISIT);
    if (last === day) return;
    localStorage.setItem(LAST_VISIT, day);
  } catch {
    if (countVisit.done) return;
  }
  countVisit.done = true;
  count("visit", last ? "back" : "new");
  if (!last || monday(last) !== monday(day)) count("visit", "week");
  if (!last || last.slice(0, 7) !== day.slice(0, 7)) count("visit", "month");
  count("from", cameFrom());
  count("device", device());
}

function cameFrom() {
  let host = "";
  try { host = new URL(document.referrer).hostname; } catch { return "direct"; }
  if (host === window.location.hostname) return "direct";
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host) || host.includes("android.youtube")) return "youtube";
  if (/(^|\.)instagram\.com$/.test(host)) return "instagram";
  if (/(^|\.)(facebook\.com|whatsapp\.com)$/.test(host)) return "facebook";
  if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host)) return "search";
  return "other";
}

function device() {
  if (!window.matchMedia("(pointer: coarse)").matches) return "computer";
  return Math.min(window.screen.width, window.screen.height) < 600 ? "phone" : "tablet";
}

function send() {
  clearTimeout(timer);
  timer = 0;
  if (!waiting.length) return;
  const body = JSON.stringify(waiting);
  waiting = [];
  if (!navigator.sendBeacon?.("/api/count", body)) fetch("/api/count", { method: "POST", body, keepalive: true }).catch(() => {});
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(); });
}
