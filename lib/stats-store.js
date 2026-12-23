import { getStore } from "@netlify/blobs";
import { shift, today } from "./day";

// One small record of totals per day, kept in the site's own Netlify storage.
// Test copies of the site count separately, so they never change the real numbers.
function store() {
  const context = globalThis.Netlify?.context?.deploy?.context;
  return getStore({ name: context && context !== "production" ? "stats-preview" : "stats", consistency: "strong" });
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

// Two visitors can arrive together, so only write if nobody else has since we read, and try again if they have.
async function change(key, edit) {
  const kept = store();
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const now = await kept.getWithMetadata(key, { type: "json" });
    const { modified } = await kept.setJSON(key, edit(now?.data ?? {}), now ? { onlyIfMatch: now.etag } : { onlyIfNew: true });
    if (modified) return true;
    await pause(Math.random() * 60 * (attempt + 1));
  }
  return false;
}

let group = null;

// Counts that arrive together are saved in one write.
export function addTotals(totals) {
  if (!group) {
    const mine = { totals: {} };
    mine.saved = pause(80).then(() => {
      group = null;
      return change(`day/${today()}`, (day) => add(day, mine.totals));
    });
    group = mine;
  }
  add(group.totals, totals);
  return group.saved;
}

function add(into, totals) {
  for (const [name, number] of Object.entries(totals)) into[name] = (into[name] ?? 0) + number;
  return into;
}

let first = null;

export async function firstDay() {
  if (!first) {
    const { blobs } = await store().list({ prefix: "day/" });
    first = blobs.map((blob) => blob.key.slice(4)).sort()[0] ?? null;
  }
  return first ?? today();
}

const finished = new Map();

export async function readDays(from, to) {
  const kept = store();
  const days = [];
  for (let day = from; day <= to; day = shift(day, 1)) days.push(day);
  const settled = shift(today(), -1);
  return Promise.all(days.map(async (day) => {
    if (finished.has(day)) return { day, totals: finished.get(day) };
    const totals = (await kept.get(`day/${day}`, { type: "json" })) ?? {};
    if (day < settled) finished.set(day, totals);
    return { day, totals };
  }));
}

// Wrong passwords: ten in fifteen minutes and the form rests until the next fifteen.
const TRIES = 10;
const quarter = () => Math.floor(Date.now() / 900000);

export async function mayTry() {
  const seen = await store().get("sign-in", { type: "json" });
  return seen?.quarter !== quarter() || seen.wrong < TRIES;
}

export function noteWrong() {
  return change("sign-in", (seen) => ({ quarter: quarter(), wrong: seen.quarter === quarter() ? seen.wrong + 1 : 1 }));
}
