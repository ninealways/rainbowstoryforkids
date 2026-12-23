import { monday, shift, today } from "./day";
import { HINDI } from "./lessons";
import { readDays } from "./stats-store";
import { getCatalogue } from "./youtube";

const NAMES = {
  from: { direct: "Typed the address or unknown", youtube: "YouTube", instagram: "Instagram", facebook: "Facebook or WhatsApp", search: "Google and other search", other: "Other sites" },
  device: { phone: "Phone", tablet: "Tablet", computer: "Computer" },
  tap: { subscribe: "Subscribe", channel: "Channel", instagram: "Instagram", live: "Live lessons" },
  done: { pop: "Balloon pop", match: "Find the pairs", count: "How many?", colouring: "Colouring pictures", tracing: "Letters traced" },
  page: { "/": "Home", "/letters": "ABC", "/hindi": "Hindi", "/numbers": "123", "/shapes": "Shapes & colours", "/colouring": "Colouring", "/games": "Games", "/games/pop": "Balloon pop", "/games/match": "Find the pairs", "/games/count": "How many?", "/stickers": "Sticker book", "/videos": "All videos", "/grown-ups": "For grown-ups" }
};
const HINDI_NAMES = Object.fromEntries(HINDI.map((item) => [item.id, `${item.glyph} ${item.word}`]));
const countries = new Intl.DisplayNames(["en"], { type: "region" });

const safe = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const number = (value) => value.toLocaleString("en-IN");
const date = (day, options = { day: "numeric", month: "short" }) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
const visitors = (totals) => (totals["visit:new"] ?? 0) + (totals["visit:back"] ?? 0);

const STYLE = `
:root{color-scheme:light;--ink:#191919;--soft:#5f5f5f;--line:#e4e4e4;--bar:#257de0;--page:#f4f7fb}
*{box-sizing:border-box}
body{margin:0;background:var(--page);color:var(--ink);font:16px/1.45 system-ui,sans-serif}
main{max-width:1120px;margin:0 auto;padding:24px 20px 60px}
header{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-bottom:20px}
h1{font-size:26px;margin:0;flex:1 1 auto}h2{font-size:17px;margin:0 0 14px}
p{margin:0}.soft{color:var(--soft);font-size:14px}
nav{display:flex;gap:4px;background:#fff;border-radius:10px;padding:4px}
nav a{padding:8px 14px;border-radius:7px;color:inherit;text-decoration:none}
nav a[aria-current]{background:#cce3fd;font-weight:600}
button{font:inherit;padding:10px 16px;border:0;border-radius:10px;background:#fff;color:inherit;cursor:pointer}
:focus-visible{outline:3px solid var(--bar);outline-offset:2px}
.numbers{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:14px}
section,.numbers>div{background:#fff;border-radius:14px;padding:18px 20px}
.numbers p:first-child{font-size:15px;white-space:nowrap}.numbers strong{display:block;font-size:32px;line-height:1.2;font-weight:600}
.lists{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px;margin-top:14px}
.plot{position:relative;height:200px;margin:8px 0 28px 44px}
.grid{position:absolute;left:0;right:0;border-top:1px solid var(--line)}
.grid span{position:absolute;right:100%;margin-right:8px;transform:translateY(-50%);font-size:13px;color:var(--soft)}
.bars{position:absolute;inset:0;display:flex}
.slot{flex:1 1 0;min-width:0;display:flex;align-items:flex-end;justify-content:center;padding:0 1px;position:relative}
.slot i{display:block;width:100%;max-width:24px;background:var(--bar);border-radius:4px 4px 0 0}
.slot:hover,.slot:focus{background:#eef4fc;outline-offset:-2px}
.slot b{position:absolute;top:100%;margin-top:6px;font-size:13px;font-weight:400;color:var(--soft);white-space:nowrap}
.slot:first-child b{left:0}.slot:last-child b{right:0}
#tip{position:fixed;z-index:2;pointer-events:none;background:#191919;color:#fff;font-size:14px;padding:6px 10px;border-radius:8px;transform:translate(-50%,calc(-100% - 8px));white-space:nowrap}
ol{list-style:none;margin:0;padding:0;display:grid;gap:11px}
li div{display:flex;justify-content:space-between;gap:12px}
li span{overflow-wrap:anywhere}li em{font-style:normal;font-variant-numeric:tabular-nums}
li i{display:block;height:7px;margin-top:4px;min-width:3px;background:var(--bar);border-radius:0 4px 4px 0}
details{margin-top:6px}summary{cursor:pointer;color:var(--soft);font-size:14px}
table{border-collapse:collapse;margin-top:10px;font-variant-numeric:tabular-nums}td,th{padding:4px 24px 4px 0;text-align:left;font-weight:400}th{color:var(--soft)}
.sign-in{max-width:340px;margin:16vh auto 0;display:grid;gap:12px}
.sign-in input{font:inherit;width:100%;padding:12px;border:1px solid #8a8a8a;border-radius:10px}
.sign-in button{background:#1b64be;color:#fff}`;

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
document.querySelectorAll(".slot").forEach(s=>{
  const show=()=>{const b=s.getBoundingClientRect();tip.textContent=s.dataset.tip;tip.hidden=false;const half=tip.offsetWidth/2+6;tip.style.left=Math.min(innerWidth-half,Math.max(half,b.left+b.width/2))+"px";tip.style.top=b.top+"px"};
  const hide=()=>{tip.hidden=true};
  s.addEventListener("pointerenter",show);s.addEventListener("pointerleave",hide);s.addEventListener("focus",show);s.addEventListener("blur",hide);
});`;

function top(value) {
  for (let size = 4; ; size *= 10) for (const step of [1, 1.5, 2, 3, 5, 7.5]) if (value <= size * step) return size * step;
}

function chart(days) {
  const most = top(Math.max(...days.map(({ totals }) => visitors(totals))));
  const labelled = new Set([0, Math.floor((days.length - 1) / 2), days.length - 1]);
  const slots = days.map(({ day, totals }, i) => {
    const people = visitors(totals);
    const words = `${date(day)}: ${number(people)} ${people === 1 ? "visitor" : "visitors"}`;
    return `<div class="slot" tabindex="0" role="img" aria-label="${words}" data-tip="${words}">${people ? `<i data-side="height" data-size="${(people / most) * 100}"></i>` : ""}${labelled.has(i) ? `<b>${date(day)}</b>` : ""}</div>`;
  }).join("");
  const lines = [0, 0.5, 1].map((part) => `<div class="grid" data-side="bottom" data-size="${part * 100}"><span>${number(most * part)}</span></div>`).join("");
  const rows = [...days].reverse().map(({ day, totals }) => `<tr><td>${date(day)}</td><td>${number(visitors(totals))}</td><td>${number(totals["visit:new"] ?? 0)}</td></tr>`).join("");
  return `<section><h2>Visitors each day</h2><div class="plot">${lines}<div class="bars">${slots}</div></div><details><summary>Show as a table</summary><table><tr><th>Day</th><th>Visitors</th><th>New</th></tr>${rows}</table></details></section>`;
}

function list(title, rows, note = "") {
  const sorted = rows.filter((row) => row[1]).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const most = sorted[0]?.[1];
  const items = sorted.map(([name, value]) => `<li><div><span>${safe(name)}</span><em>${number(value)}</em></div><i data-side="width" data-size="${(value / most) * 100}"></i></li>`).join("");
  return `<section><h2>${title}</h2>${items ? `<ol>${items}</ol>` : `<p class="soft">Nothing yet in these days.</p>`}${note && `<p class="soft">${note}</p>`}</section>`;
}

export async function statsPage(length) {
  const day = today();
  const week = monday(day);
  const month = `${day.slice(0, 7)}-01`;
  const start = shift(day, 1 - length);
  let all;
  try {
    all = await readDays([start, week, month].sort()[0], day);
  } catch (error) {
    console.warn("Stats could not be read:", error.message);
    return (nonce) => shell(nonce, "Stats", "<h1>Stats</h1><p>The stats storage did not answer. If this keeps happening, check the function log in Netlify.</p>");
  }
  const catalogue = await getCatalogue();
  const days = all.filter((one) => one.day >= start);
  const sum = (from, name) => all.reduce((total, one) => total + (one.day >= from ? one.totals[name] ?? 0 : 0), 0);

  const totals = {};
  for (const one of days) for (const [name, value] of Object.entries(one.totals)) totals[name] = (totals[name] ?? 0) + value;
  const kind = (wanted) => Object.entries(totals).filter(([name]) => name.startsWith(`${wanted}:`)).map(([name, value]) => [name.slice(wanted.length + 1), value]);
  const named = (wanted) => kind(wanted).map(([id, value]) => [NAMES[wanted][id] ?? id, value]);
  const played = Object.fromEntries(kind("video"));
  const shelf = (items) => items.map((item) => [item.title, played[item.id] ?? 0]);
  const listed = new Set([...catalogue.videos, ...catalogue.shorts, ...catalogue.playlists].map((item) => item.id));
  const gone = Object.entries(played).reduce((total, [id, value]) => total + (listed.has(id) ? 0 : value), 0);
  const views = kind("page").reduce((total, [, value]) => total + value, 0);
  const plays = Object.values(played).reduce((total, value) => total + value, 0);

  const tile = (name, value, note) => `<div><p>${name}</p><strong>${number(value)}</strong><p class="soft">${note}</p></div>`;
  const body = `
<header><h1>Stats</h1><nav aria-label="How many days">${[7, 30, 90].map((n) => `<a href="/stats?days=${n}"${n === length ? ' aria-current="page"' : ""}>${n} days</a>`).join("")}</nav><form method="post" action="/stats"><button name="leave" value="1">Sign out</button></form></header>
<div class="numbers">
${tile("Visitors today", visitors(all.at(-1).totals), date(day))}
${tile("Visitors this week", sum(week, "visit:week"), `Since ${date(week)}`)}
${tile("Visitors this month", sum(month, "visit:month"), `Since ${date(month)}`)}
${tile("Pages opened", views, `Last ${length} days`)}
${tile("Videos started", plays, `Last ${length} days`)}
${tile("Subscribe taps", totals["tap:subscribe"] ?? 0, `Last ${length} days`)}
</div>
${chart(days)}
<div class="lists">
${list("Videos started", shelf(catalogue.videos), gone ? `${number(gone)} more were for videos no longer listed.` : "")}
${list("Shorts started", shelf(catalogue.shorts))}
${list("Playlists started", shelf(catalogue.playlists))}
${list("ABC letters played", kind("letters"))}
${list("Hindi vowels played", kind("hindi").map(([id, value]) => [HINDI_NAMES[id] ?? id, value]))}
${list("Numbers played", kind("numbers"))}
${list("Finished", named("done"))}
${list("Pages opened", named("page"))}
${list("Links tapped", named("tap"))}
${list("Countries", kind("country").map(([code, value]) => [countries.of(code) ?? code, value]), "Counted once a day for each visitor.")}
${list("Where they came from", named("from"), "Counted once a day for each visitor.")}
${list("Devices", named("device"), "Counted once a day for each visitor.")}
${list("New or returning", [["New", totals["visit:new"] ?? 0], ["Returning", totals["visit:back"] ?? 0]], "Counted once a day for each visitor.")}
</div>
<p class="soft">Days follow India time. A visitor is one browser, so someone using a phone and a computer counts twice. This browser is no longer counted.</p>
<div id="tip" hidden></div>`;
  return (nonce) => shell(nonce, "Stats", body, SCRIPT);
}
