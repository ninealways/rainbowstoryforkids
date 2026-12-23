import { unstable_cache } from "next/cache";
import { SAVED_SHORTS, SAVED_VIDEOS } from "./saved-videos";
import { describe, isLive } from "./topics";

const CHANNEL_ID = "UCOA_Qi1HLQCAkf5gPR1jyRg";
const CHANNEL_URL = `https://www.youtube.com/channel/${CHANNEL_ID}`;
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const BROWSE_URL = "https://www.youtube.com/youtubei/v1/browse?prettyPrint=false";
const REFRESH_SECONDS = 300;
const MAX_PAGES = 12;

function extractInitialData(html) {
  const marker = "var ytInitialData = ";
  const start = html.indexOf(marker);
  if (start < 0) throw new Error("YouTube initial data not found");

  const jsonStart = start + marker.length;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = jsonStart; index < html.length; index += 1) {
    const character = html[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') inString = false;
    } else if (character === '"') {
      inString = true;
    } else if (character === "{") {
      depth += 1;
    } else if (character === "}" && --depth === 0) {
      return JSON.parse(html.slice(jsonStart, index + 1));
    }
  }

  throw new Error("YouTube initial data was incomplete");
}

function decodeXml(value = "") {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function getXmlTag(entry, tag) {
  const match = entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
  return decodeXml(match?.[1]?.trim() || "");
}

function getXmlAttribute(entry, tag, attribute) {
  const match = entry.match(new RegExp(`<${tag}[^>]*${attribute}="([^"]+)"[^>]*/?>`));
  return decodeXml(match?.[1] || "");
}

function walk(value, visit) {
  if (!value || typeof value !== "object") return;
  visit(value);
  Object.values(value).forEach((child) => walk(child, visit));
}

function get(url, options) {
  return fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000), ...options });
}

// A channel tab shows its first page in the HTML; the rest arrives through a "continuation" token.
async function readTab(tab, collect) {
  const response = await get(`${CHANNEL_URL}/${tab}`, { headers: { "accept-language": "en" } });
  if (!response.ok) throw new Error(`YouTube ${tab} page returned ${response.status}`);
  const html = await response.text();
  const clientVersion = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)?.[1];
  const visitorData = html.match(/"visitorData":"([^"]+)"/)?.[1];
  const found = new Map();
  let data = extractInitialData(html);

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const before = found.size;
    let token = "";
    walk(data, (node) => {
      const item = collect(node);
      if (item?.id && !found.has(item.id)) found.set(item.id, item);
      token ||= node.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token || "";
    });
    if (!token || !clientVersion || found.size === before) break;

    try {
      const next = await get(BROWSE_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          context: { client: { clientName: "WEB", clientVersion, visitorData, hl: "en" } },
          continuation: decodeURIComponent(token)
        })
      });
      if (!next.ok) break;
      data = await next.json();
    } catch {
      break; // Keep the pages already read.
    }
  }

  return [...found.values()];
}

function lockup(node, type) {
  const item = node.lockupViewModel;
  if (item?.contentType !== type) return null;
  const metadata = item.metadata?.lockupMetadataViewModel;
  return {
    id: item.contentId,
    title: metadata?.title?.content || "",
    views: metadata?.metadata?.contentMetadataViewModel?.metadataRows
      ?.flatMap((row) => row.metadataParts || [])
      .map((part) => part.text?.content || "")
      .find((text) => /views?$/i.test(text))?.replace(/\s*views?$/i, "") || "",
    duration: item.contentImage?.thumbnailViewModel?.overlays?.[0]?.thumbnailBottomOverlayViewModel?.badges?.[0]?.thumbnailBadgeViewModel?.text || "",
    url: item.rendererContext?.commandContext?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || ""
  };
}

const readVideos = () => readTab("videos", (node) => lockup(node, "LOCKUP_CONTENT_TYPE_VIDEO"));

const readShorts = () => readTab("shorts", (node) => {
  const item = node.shortsLockupViewModel;
  return item && {
    id: item.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId || item.entityId?.replace("shorts-shelf-item-", ""),
    title: item.overlayMetadata?.primaryText?.content || item.accessibilityText?.replace(/, [^,]* views?.*$/i, "") || ""
  };
});

const readPlaylists = () => readTab("playlists", (node) => lockup(node, "LOCKUP_CONTENT_TYPE_PLAYLIST"));

async function readFeed() {
  const response = await get(FEED_URL);
  if (!response.ok) throw new Error(`YouTube feed returned ${response.status}`);
  return [...(await response.text()).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => ({
    id: getXmlTag(entry, "yt:videoId"),
    title: getXmlTag(entry, "title"),
    published: getXmlTag(entry, "published"),
    views: getXmlAttribute(entry, "media:statistics", "views"),
    short: getXmlAttribute(entry, "link", "href").includes("/shorts/")
  }));
}

const readChannel = unstable_cache(async () => {
  const [feed, videos, shorts, playlists] = (
    await Promise.allSettled([readFeed(), readVideos(), readShorts(), readPlaylists()])
  ).map((result) => (result.status === "fulfilled" ? result.value : []));

  // Throwing keeps an empty answer out of the cache.
  if (!feed.length && !videos.length) throw new Error("YouTube could not be reached");
  return { feed, videos, shorts, playlists };
}, ["rainbow-channel-v1"], { revalidate: REFRESH_SECONDS });

const savedVideos = SAVED_VIDEOS.map(([id, title, duration, views]) => ({ id, title, duration, views }));
const savedShorts = SAVED_SHORTS.map(([id, title]) => ({ id, title }));

// The feed is the quickest to show a new upload, so it goes first and wins on details.
function merge(feed, page, saved) {
  const byId = new Map(feed.map((item) => [item.id, item]));
  page.forEach((item) => byId.set(item.id, { ...item, ...byId.get(item.id) }));
  if (!page.length) saved.forEach((item) => byId.has(item.id) || byId.set(item.id, item));
  return [...byId.values()].filter((item) => item.id && item.title && !isLive(item.title));
}

const card = (short) => ({ id, title, duration = "", views = "", published = "" }) =>
  ({ id, short, duration, views, published, ...describe(title) });

export async function getCatalogue() {
  let channel = { feed: [], videos: [], shorts: [], playlists: [] };
  try {
    channel = await readChannel();
  } catch {
    // Fall through to the saved videos.
  }

  return {
    videos: merge(channel.feed.filter((item) => !item.short), channel.videos, savedVideos).map(card(false)),
    shorts: merge(channel.feed.filter((item) => item.short), channel.shorts, savedShorts).map(card(true)),
    playlists: channel.playlists
      .map(({ id, title, url }) => ({ id, title, cover: new URLSearchParams(url.split("?")[1] || "").get("v") }))
      .filter((playlist) => playlist.cover)
  };
}
