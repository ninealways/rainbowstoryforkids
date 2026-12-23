import { monday, shift, today } from "./day";
import { HINDI, LETTERS, NUMBERS } from "./lessons";
import { firstDay, readDays } from "./stats-store";
import { getCatalogue } from "./youtube";

const NAMES = {
  from: { direct: "🔗 Typed the address or unknown", youtube: "▶️ YouTube", instagram: "📷 Instagram", facebook: "💬 Facebook or WhatsApp", search: "🔍 Google and other search", other: "🌐 Other sites" },
  device: { phone: "📱 Phone", tablet: "📲 Tablet", computer: "💻 Computer" },
  tap: { subscribe: "Subscribe", channel: "Channel", instagram: "Instagram", live: "Live lessons" },
  done: { pop: "🎈 Balloon pop", match: "🃏 Find the pairs", count: "🔢 How many?", colouring: "🎨 Colouring pictures", tracing: "✏️ Letters traced" },
  page: { "/": "Home", "/letters": "ABC", "/hindi": "Hindi", "/numbers": "123", "/shapes": "Shapes & colours", "/colouring": "Colouring", "/games": "Games", "/games/pop": "Balloon pop", "/games/match": "Find the pairs", "/games/count": "How many?", "/stickers": "Sticker book", "/videos": "All videos", "/grown-ups": "For grown-ups" }
};
const countries = new Intl.DisplayNames(["en"], { type: "region" });

const safe = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const number = (value) => value.toLocaleString("en-IN");
const date = (day, options = { day: "numeric", month: "short" }) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
const visitors = (totals) => (totals["visit:new"] ?? 0) + (totals["visit:back"] ?? 0);

const STYLE = `
:root{color-scheme:light;--ink:#2c1758;--soft:#665b80;--line:#e8e3f3;--bar:#6a4ce2;--page:#dff5ff}
*{box-sizing:border-box}
body{margin:0;background:var(--page);color:var(--ink);font:17px/1.4 ui-rounded,"SF Pro Rounded",Nunito,system-ui,sans-serif}
main{max-width:1160px;margin:0 auto;padding:20px 20px 60px}
header{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-bottom:16px}
h1{font-size:28px;margin:0;flex:1 1 auto}h2{font-size:20px;line-height:1.2;margin:0 0 14px}
p{margin:0}.soft{color:var(--soft);font-size:15px}
nav{display:flex;gap:4px;background:#fff;border-radius:24px;padding:4px}
nav a{padding:9px 16px;border-radius:20px;color:inherit;text-decoration:none;font-weight:600}
nav a[aria-current]{background:#43208c;color:#fff}
button{font:inherit;font-weight:600;padding:12px 18px;border:0;border-radius:24px;background:#fff;color:inherit;cursor:pointer}
:focus-visible{outline:3px solid #43208c;outline-offset:2px}
section,.numbers>div{background:#fff;border-radius:22px;padding:20px 22px;min-width:0}
.hero{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:clamp(8px,3vw,40px);min-height:330px;padding:24px 24px 18px;background:#8fdcff url(/art/garden.webp) center bottom/cover;overflow:hidden}
.hero img{width:clamp(90px,21vw,230px);height:auto;flex:none;animation:bob 3s ease-in-out infinite alternate;transform-origin:bottom}
.hero img:last-child{width:clamp(66px,15vw,166px);animation-delay:-1.5s}
.today{align-self:center;background:#fff;border:5px solid #43208c;border-radius:30px;padding:16px 26px 20px;text-align:center;width:min(100%,370px)}
.today strong{display:block;font-size:84px;line-height:1;font-weight:800;margin:2px 0 4px}
.goal{margin-top:14px;font-size:15px}.meter{height:14px;border-radius:7px;background:#e2daf8;margin-bottom:6px;overflow:hidden}.meter i{display:block;height:100%;border-radius:0 7px 7px 0;background:var(--bar)}
.numbers{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin:14px 0}
.numbers strong{display:block;font-size:38px;line-height:1.15;font-weight:800}
.learn{margin:14px 0}.lists{columns:330px;column-gap:14px}.lists>section{break-inside:avoid;margin-bottom:14px}
.plot{position:relative;height:210px;margin:30px 0 30px 44px}
.grid{position:absolute;left:0;right:0;border-top:1px solid var(--line)}
.grid span{position:absolute;right:100%;margin-right:8px;transform:translateY(-50%);font-size:14px;color:var(--soft)}
.bars{position:absolute;inset:0;display:flex}
.slot{flex:1 1 0;min-width:0;display:flex;align-items:flex-end;justify-content:center;padding:0 1px;position:relative}
.slot i{position:relative;display:block;width:100%;max-width:24px;background:var(--bar);border-radius:4px 4px 0 0;animation:grow .6s ease-out;transform-origin:bottom}
.slot:hover,.slot:focus{background:#f3effd;outline-offset:-2px}
.slot b{position:absolute;top:100%;margin-top:6px;font-size:14px;font-weight:400;color:var(--soft);white-space:nowrap}
.slot:first-child b{left:0}.slot:last-child b{right:0}
#tip{position:fixed;z-index:2;pointer-events:none;background:#2c1758;color:#fff;font-size:15px;padding:7px 12px;border-radius:12px;transform:translate(-50%,calc(-100% - 8px));white-space:nowrap}
ol{list-style:none;margin:0;padding:0;display:grid;gap:12px}
li div{display:flex;justify-content:space-between;gap:12px}
li span{overflow-wrap:anywhere}li em,.watch em{font-style:normal;font-weight:700;font-variant-numeric:tabular-nums}
li i{display:block;height:9px;margin-top:4px;min-width:4px;background:var(--bar);border-radius:0 4px 4px 0;animation:stretch .6s ease-out;transform-origin:left}
.watch{gap:10px}.watch li{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center}
.watch img{width:96px;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:var(--line);display:block}
.watch li:first-child{grid-template-columns:1fr auto;font-size:19px;font-weight:700;margin-bottom:4px}
.watch li:first-child img{grid-column:1/-1;width:100%;border-radius:16px}
.tall{grid-template-columns:repeat(3,1fr);gap:14px 10px}.tall img{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:14px;background:var(--line);display:block;margin-bottom:6px}.tall li{font-size:15px;line-height:1.25}.tall em{display:block;font-size:19px}
.keys{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px}
.keys div{border-radius:12px;padding:7px 4px 6px;text-align:center;font-size:14px;line-height:1.2;background:#f3f0fa;color:var(--soft)}
.keys b{display:block;font-size:25px;line-height:1.25;color:var(--ink)}
.keys .k1{background:#ddd2fa;color:var(--ink)}.keys .k2{background:#bfaaf2;color:var(--ink)}.keys .k3{background:#8562dd}.keys .k4{background:#5a35b5}
.keys .k3,.keys .k4,.keys .k3 b,.keys .k4 b{color:#fff}
h3{font-size:16px;margin:18px 0 8px}h2+h3{margin-top:0}
.end{margin-top:18px;display:grid;gap:6px}
details{margin-top:6px}summary{cursor:pointer;color:var(--soft);font-size:15px}
table{border-collapse:collapse;margin-top:10px;font-variant-numeric:tabular-nums}td,th{padding:4px 24px 4px 0;text-align:left;font-weight:400}th{color:var(--soft)}
.sign-in{max-width:340px;margin:16vh auto 0;display:grid;gap:12px}
.sign-in input{font:inherit;width:100%;padding:12px 16px;border:2px solid #7a6d99;border-radius:16px}
.sign-in button{background:#43208c;color:#fff}
@keyframes grow{from{transform:scaleY(0)}}@keyframes stretch{from{transform:scaleX(0)}}@keyframes bob{from{transform:rotate(-1.5deg)}to{transform:rotate(1.5deg) translateY(-4px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
@media (max-width:640px){main{padding:14px 12px 50px}h1{flex:1 1 40%}nav{order:1;flex:1 1 100%}nav a{flex:1;text-align:center}.numbers p:first-child{font-size:15px}.keys{grid-template-columns:repeat(5,1fr)}.hero{flex-wrap:wrap;gap:22px 40px;padding:18px 14px 10px}.today{order:-1}.hero img{width:130px}.hero img:last-child{width:94px}.numbers{grid-template-columns:1fr 1fr;gap:10px}.numbers>div{padding:14px 16px}section{padding:18px 16px}nav a{padding:9px 13px}}`;

function shell(nonce, title, body, script = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title}</title><link rel="icon" href="data:,"><style nonce="${nonce}">${STYLE}</style></head><body><main>${body}</main>${script && `<script nonce="${nonce}">${script}</script>`}</body></html>`;
}

export function signInPage(nonce, problem = "") {
  return shell(nonce, "Sign in", `<form class="sign-in" method="post" action="/stats"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus>${problem && `<p role="alert">${safe(problem)}</p>`}<button>Sign in</button></form>`);
}

// Heights and widths are set by script because the page forbids inline styles.
const SCRIPT = `
try{localStorage.setItem("rainbow-do-not-count","1")}catch{}
document.querySelectorAll("[data-size]").forEach(e=>{e.style[e.dataset.side]=e.dataset.size+"%"});
const tip=document.getElementById("tip");
document.querySelectorAll("ol img").forEach(i=>{const other=()=>{const next=i.dataset.other;delete i.dataset.other;if(next)i.src=next};i.addEventListener("error",other);if(i.complete&&!i.naturalWidth)other()});
document.querySelectorAll("[data-tip]").forEach(s=>{
  const show=()=>{const b=s.getBoundingClientRect();tip.textContent=s.dataset.tip;tip.hidden=false;const half=tip.offsetWidth/2+6;tip.style.left=Math.min(innerWidth-half,Math.max(half,b.left+b.width/2))+"px";tip.style.top=b.top+"px"};
  const hide=()=>{tip.hidden=true};
  s.addEventListener("pointerenter",show);s.addEventListener("pointerleave",hide);s.addEventListener("focus",show);s.addEventListener("blur",hide);
});`;

function top(value) {
  for (let size = 4; ; size *= 10) for (const step of [1, 1.5, 2, 3, 5, 7.5]) if (value <= size * step) return size * step;
}

function chart(days) {
  const counts = days.map(({ totals }) => visitors(totals));
  const best = Math.max(...counts);
  const most = top(best);
  const labelled = new Set([0, Math.floor((days.length - 1) / 2), days.length - 1]);
  const slots = days.map(({ day }, i) => {
    const people = counts[i];
    const words = `${date(day)}: ${number(people)} ${people === 1 ? "visitor" : "visitors"}`;
    return `<div class="slot" tabindex="0" role="img" aria-label="${words}" data-tip="${words}">${people ? `<i data-side="height" data-size="${(people / most) * 100}"></i>` : ""}${labelled.has(i) ? `<b>${date(day)}</b>` : ""}</div>`;
  }).join("");
  const lines = [0, 0.5, 1].map((part) => `<div class="grid" data-side="bottom" data-size="${part * 100}"><span>${number(most * part)}</span></div>`).join("");
  const rows = [...days].reverse().map(({ day, totals }) => `<tr><td>${date(day)}</td><td>${number(visitors(totals))}</td><td>${number(totals["visit:new"] ?? 0)}</td></tr>`).join("");
  const busiest = best ? `<p class="soft">Busiest day: ${date(days[counts.lastIndexOf(best)].day, { weekday: "long", day: "numeric", month: "long" })}, with ${number(best)} ${best === 1 ? "visitor" : "visitors"}.</p>` : "";
  return `<section><h2>Visitors each day</h2>${busiest}<div class="plot">${lines}<div class="bars">${slots}</div></div><details><summary>Show as a table</summary><table><tr><th>Day</th><th>Visitors</th><th>New</th></tr>${rows}</table></details></section>`;
}

const ranked = (rows, most) => rows.filter((row) => row[1]).sort((a, b) => b[1] - a[1]).slice(0, most);

function list(title, rows, note = "") {
  const sorted = ranked(rows, 8);
  if (!sorted.length) return "";
  const items = sorted.map(([name, value]) => `<li><div><span>${safe(name)}</span><em>${number(value)}</em></div><i data-side="width" data-size="${(value / sorted[0][1]) * 100}"></i></li>`).join("");
  return `<section><h2>${title}</h2><ol>${items}</ol>${note && `<p class="soft end">${note}</p>`}</section>`;
}

// The favourite gets a big picture, the rest line up under it.
function watched(title, items, played, note = "") {
  const sorted = ranked(items.map((item) => [item, played[item.id]]), 6);
  if (!sorted.length) return "";
  const rows = sorted.map(([item, value]) => {
    const picture = `https://i.ytimg.com/vi/${encodeURIComponent(item.cover || item.id)}`;
    return `<li><img src="${picture}/${item.short ? "oardefault" : "mqdefault"}.jpg" data-other="${picture}/hqdefault.jpg" alt="">${item.short ? "" : `<span>${safe(item.title)}</span>`}<em>${number(value)}</em>${item.short ? `<span>${safe(item.title)}</span>` : ""}</li>`;
  }).join("");
  return `<section><h2>${title}</h2><ol class="${sorted[0][0].short ? "tall" : "watch"}">${rows}</ol>${note && `<p class="soft end">${note}</p>`}</section>`;
}

// Every letter keeps its place, and gets deeper the more it is played.
function keys(title, items, plays) {
  const most = Math.max(0, ...Object.values(plays));
  if (!most) return "";
  const tiles = items.map((item) => {
    const value = plays[item.id] ?? 0;
    const words = `${item.glyph}, ${item.word}: played ${number(value)} ${value === 1 ? "time" : "times"}`;
    return `<div class="k${value ? Math.ceil((value / most) * 4) : 0}" tabindex="0" role="img" aria-label="${safe(words)}" data-tip="${safe(words)}"><b>${safe(item.glyph)}</b>${number(value)}</div>`;
  }).join("");
  return `<h3>${title}</h3><div class="keys">${tiles}</div>`;
}

const flag = (code) => String.fromCodePoint(...[...code].map((letter) => 127397 + letter.charCodeAt(0)));

function goalAfter(value) {
  for (let size = 10; ; size *= 10) for (const step of [1, 2.5, 5]) if (value < size * step) return size * step;
}

export async function statsPage(length) {
  const day = today();
  const week = monday(day);
  const month = `${day.slice(0, 7)}-01`;
  const lastWeek = shift(week, -7);
  const lastMonth = `${shift(month, -1).slice(0, 7)}-01`;
  const start = shift(day, 1 - length);
  const before = shift(start, -length);
  let all;
  let first;
  try {
    first = await firstDay();
    all = await readDays([[before, lastWeek, lastMonth].sort()[0], first].sort()[1], day);
  } catch (error) {
    console.warn("Stats could not be read:", error.message);
    return (nonce) => shell(nonce, "Stats", "<h1>Stats</h1><p>The stats storage did not answer. If this keeps happening, check the function log in Netlify.</p>");
  }
  const catalogue = await getCatalogue();
  const gather = (from, to) => {
    const totals = {};
    for (const one of all) if (one.day >= from && one.day <= to) for (const [name, value] of Object.entries(one.totals)) totals[name] = (totals[name] ?? 0) + value;
    return totals;
  };
  const totals = gather(start, day);
  const earlier = first <= before ? gather(before, shift(start, -1)) : null;
  const kind = (wanted, from = totals) => Object.entries(from).filter(([name]) => name.startsWith(`${wanted}:`)).map(([name, value]) => [name.slice(wanted.length + 1), value]);
  const allOf = (wanted) => (from) => kind(wanted, from).reduce((total, [, value]) => total + value, 0);
  const named = (wanted) => kind(wanted).map(([id, value]) => [NAMES[wanted][id] ?? id, value]);
  const played = Object.fromEntries(kind("video"));
  const listed = new Set([...catalogue.videos, ...catalogue.shorts, ...catalogue.playlists].map((item) => item.id));
  const gone = Object.entries(played).reduce((total, [id, value]) => total + (listed.has(id) ? 0 : value), 0);

  const now = visitors(all.at(-1).totals);
  const past = all.slice(0, -1).map((one) => visitors(one.totals));
  const yesterday = past.at(-1);
  const record = Math.max(0, ...past);
  const message = !now ? "Nobody yet today. The day is young!"
    : record && now > record ? `Your best day since ${date(all[0].day)}!`
    : past.length ? `Yesterday: ${number(yesterday)}` : "Your very first day of counting!";
  const thisMonth = gather(month, day)["visit:month"] ?? 0;
  const goal = goalAfter(thisMonth);

  const change = (count) => {
    const was = earlier && count(earlier);
    const plain = `Last ${length} days`;
    if (!was || was < 10) return plain;
    const percent = Math.round((count(totals) / was - 1) * 100);
    return percent ? `${percent > 0 ? "▲ Up" : "▼ Down"} ${Math.abs(percent)}% on the ${length} days before` : `Same as the ${length} days before`;
  };
  const tile = (icon, name, count) => `<div><p>${icon} ${name}</p><strong>${number(count(totals))}</strong><p class="soft">${change(count)}</p></div>`;
  const weekly = gather(week, day)["visit:week"] ?? 0;
  const known = first <= lastWeek ? `Last week: ${number(gather(lastWeek, shift(week, -1))["visit:week"] ?? 0)}` : `Since ${date(week, { weekday: "long" })}`;

  // Always a full week wide, but no long empty stretch from before counting began.
  const from = [start, [first, shift(day, -6)].sort()[0]].sort()[1];
  const drawn = [];
  const byDay = new Map(all.map((one) => [one.day, one]));
  for (let each = from; each <= day; each = shift(each, 1)) drawn.push(byDay.get(each) ?? { day: each, totals: {} });

  const lessons = [["ABC", LETTERS, "letters"], ["Hindi", HINDI, "hindi"], ["123", NUMBERS, "numbers"]].map(([title, items, id]) => keys(title, items, Object.fromEntries(kind(id)))).join("");
  const once = "Counted once a day for each visitor.";
  const cards = [
    ["videos", watched("Favourite videos", catalogue.videos, played, gone ? `${number(gone)} more were for videos no longer listed.` : "")],
    ["Shorts", watched("Favourite Shorts", catalogue.shorts, played)],
    ["playlists", watched("Favourite playlists", catalogue.playlists, played)],
    ["games", list("Finished by children", named("done"))],
    ["countries", list("Around the world", kind("country").map(([code, value]) => [`${flag(code)} ${countries.of(code) ?? code}`, value]), once)],
    ["where people came from", list("How they found you", named("from"), once)],
    ["links", list("Links tapped", named("tap"))],
    ["devices", list("What they play on", named("device"), once)],
    ["new or returning", list("New and returning", [["👋 New", totals["visit:new"] ?? 0], ["💜 Came back", totals["visit:back"] ?? 0]], once)],
    ["pages", list("Pages opened", named("page"))]
  ];
  const waiting = [...(lessons ? [] : ["letters and numbers"]), ...cards.filter((card) => !card[1]).map((card) => card[0])];

  const body = `
<header><h1>Stats</h1><nav aria-label="How many days">${[7, 30, 90].map((n) => `<a href="/stats?days=${n}"${n === length ? ' aria-current="page"' : ""}>${n} days</a>`).join("")}</nav><form method="post" action="/stats"><button name="leave" value="1">Sign out</button></form></header>
<section class="hero"><img src="/art/golu.webp" alt="" width="423" height="345"><div class="today"><h2>Visitors today</h2><strong>${number(now)}</strong><p>${message}</p>
<div class="goal"><div class="meter"><i data-side="width" data-size="${(thisMonth / goal) * 100}"></i></div>${number(thisMonth)} this month. ${number(goal - thisMonth)} more to reach ${number(goal)}!</div></div><img src="/art/miku.webp" alt="" width="294" height="334"></section>
<div class="numbers">
<div><p>🧒 Visitors this week</p><strong>${number(weekly)}</strong><p class="soft">${known}</p></div>
${tile("🎬", "Videos started", allOf("video"))}
${tile("🏡", "Pages opened", allOf("page"))}
${tile("🔔", "Subscribe taps", (from) => from["tap:subscribe"] ?? 0)}
</div>
${chart(drawn)}
${lessons && `<section class="learn"><h2>What they love to learn</h2>${lessons}</section>`}
<div class="lists${lessons ? "" : " learn"}">${cards.map((card) => card[1]).join("")}</div>
<div class="end soft">${waiting.length ? `<p>Nothing yet in these days for: ${waiting.join(", ")}.</p>` : ""}
<p>Counting since ${date(first, { day: "numeric", month: "long", year: "numeric" })}, in India time. A visitor is one browser, so someone using a phone and a computer counts twice. This browser is no longer counted.</p></div>
<div id="tip" hidden></div>`;
  return (nonce) => shell(nonce, "Stats", body, SCRIPT);
}
