"use client";

import Icon from "./Icon";
import { useWorld } from "./World";

export function VideoCard({ video, onPlay, badge }) {
  const { watch } = useWorld();
  return (
    <button className={`video ${video.short ? "short" : ""}`} onClick={() => (onPlay || watch)(video)} aria-label={`Play ${video.title}`}>
      <span className="thumb">
        <img src={`https://i.ytimg.com/vi/${video.cover || video.id}/${video.short ? "oardefault" : badge ? "maxresdefault" : "mqdefault"}.jpg`} alt="" loading="lazy"
          onError={(e) => { if (!e.currentTarget.src.endsWith("hqdefault.jpg")) e.currentTarget.src = `https://i.ytimg.com/vi/${video.cover || video.id}/hqdefault.jpg`; }} />
        <span className="play"><Icon name="play" /></span>
        {badge && <span className="badge">{badge}</span>}
        {/^\d+(:\d+)+$/.test(video.duration) && <span className="time">{video.duration}</span>}
      </span>
      <span className="video-title">{video.title}</span>
    </button>
  );
}

// One sideways row. Tapping a video lines the rest of the row up behind it.
export function Shelf({ title, items }) {
  const { watch } = useWorld();
  if (!items.length) return null;
  return (
    <section className="shelf">
      <h2>{title}</h2>
      <div className={`shelf-row ${items[0].short ? "shorts" : ""}`}>
        {items.map((video) => <VideoCard key={video.id} video={video} onPlay={(v) => watch(v, items)} />)}
      </div>
    </section>
  );
}

// The videos and Shorts that belong to a topic, as two shelves.
export function TopicShelves({ topic, name, limit = 24 }) {
  const { videos, shorts } = useWorld();
  const about = (video) => video.topics.includes(topic);
  return (
    <div className="screening">
      <Shelf title={`${name} videos`} items={videos.filter(about).slice(0, limit)} />
      <Shelf title={`${name} Shorts`} items={shorts.filter(about).slice(0, limit)} />
    </div>
  );
}
