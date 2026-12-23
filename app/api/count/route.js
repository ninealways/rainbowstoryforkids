import { HINDI, LETTERS, NUMBERS } from "../../../lib/lessons";
import { fromThisSite } from "../../../lib/same-site";
import { addTotals } from "../../../lib/stats-store";
import { getCatalogue } from "../../../lib/youtube";

export const dynamic = "force-dynamic";

// Only these can be counted, so nobody can fill the stats with made-up entries.
const KNOWN = {
  visit: ["new", "back", "week", "month"],
  from: ["direct", "youtube", "instagram", "facebook", "search", "other"],
  device: ["phone", "tablet", "computer"],
  tap: ["subscribe", "channel", "instagram", "live"],
  done: ["pop", "match", "count", "colouring", "tracing"],
  page: ["/", "/letters", "/hindi", "/numbers", "/shapes", "/colouring", "/games", "/games/pop", "/games/match", "/games/count", "/stickers", "/videos", "/grown-ups"],
  letters: LETTERS.map((item) => item.id),
  hindi: HINDI.map((item) => item.id),
  numbers: NUMBERS.map((item) => item.id)
};
const ONCE = ["visit", "from", "device"];
const known = Object.fromEntries(Object.entries(KNOWN).map(([kind, ids]) => [kind, new Set(ids.map(String))]));

const done = (status = 204) => new Response(null, { status });

function country(request) {
  let code = globalThis.Netlify?.context?.geo?.country?.code;
  try { code ||= JSON.parse(Buffer.from(request.headers.get("x-nf-geo") ?? "", "base64").toString()).country?.code; } catch { /* Not sent. */ }
  return /^[A-Z]{2}$/.test(code ?? "") ? code : null;
}

export async function POST(request) {
  if (!fromThisSite(request)) return done(403);
  if (/bot|crawl|spider|preview|headless|lighthouse/i.test(request.headers.get("user-agent") ?? "bot")) return done();
  const body = await request.text();
  if (body.length > 4000) return done(413);
  let events;
  try { events = JSON.parse(body); } catch { return done(400); }
  if (!Array.isArray(events) || events.length > 40) return done(400);

  const totals = {};
  let videos;
  for (const event of events) {
    if (!Array.isArray(event)) continue;
    const [kind, id] = event.map(String);
    if (kind === "video") {
      if (!videos) {
        const catalogue = await getCatalogue();
        videos = new Set([...catalogue.videos, ...catalogue.shorts, ...catalogue.playlists].map((item) => item.id));
      }
      if (!videos.has(id)) continue;
    } else if (!Object.hasOwn(known, kind) || !known[kind].has(id)) continue;
    const name = `${kind}:${id}`;
    totals[name] = ONCE.includes(kind) ? 1 : (totals[name] ?? 0) + 1;
  }
  if (totals["visit:new"] && totals["visit:back"]) delete totals["visit:back"];
  if (totals["visit:new"] || totals["visit:back"]) {
    const code = country(request);
    if (code) totals[`country:${code}`] = 1;
  }
  if (!Object.keys(totals).length) return done();

  try {
    if (!(await addTotals(totals))) console.warn("Stats: too busy, some counts were dropped.");
  } catch (error) {
    // Counting must never get in the way of the site.
    console.warn("Stats could not be saved:", error.message);
  }
  return done();
}
