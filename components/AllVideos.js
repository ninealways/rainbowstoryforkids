"use client";

import { useState } from "react";
import { sfx } from "../lib/sound";
import { toPlaylistCard } from "./Home";
import Icon from "./Icon";
import { VideoCard } from "./Videos";
import { useWorld } from "./World";

const TOPICS = [["", "All"], ["letters", "ABC"], ["numbers", "123"], ["hindi", "Hindi"], ["shapes", "Shapes"], ["colouring", "Colouring"], ["quiz", "Quiz"], ["songs", "Songs"]];
const STEP = 24;

export default function AllVideos() {
  const { videos, shorts, playlists, watch } = useWorld();
  const [kind, setKind] = useState("videos");
  const [topic, setTopic] = useState("");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(STEP);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const source = { videos, shorts, playlists: playlists.map(toPlaylistCard) }[kind];
  const found = source.filter((video) => (kind === "playlists" || !topic || video.topics.includes(topic)) && words.every((word) => video.title.toLowerCase().includes(word)));
  const change = (set) => (value) => { sfx("tap"); set(value); setShown(STEP); };

  return (
    <main className="page wide">
      <h1 className="page-title">All videos</h1>
      <div className="tabs" role="group" aria-label="Kind">
        {[["videos", "Videos"], ["shorts", "Shorts"], ["playlists", "Playlists"]].map(([id, name]) => <button key={id} aria-pressed={kind === id} onClick={() => change(setKind)(id)}>{name}</button>)}
      </div>
      <label className="search"><Icon name="search" /><input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(STEP); }} placeholder="Find a video" aria-label="Find a video" /></label>
      {kind !== "playlists" && <div className="tabs small" role="group" aria-label="Topic">{TOPICS.filter(([id]) => !id || source.some((video) => video.topics.includes(id))).map(([id, name]) => <button key={name} aria-pressed={topic === id} onClick={() => change(setTopic)(id)}>{name}</button>)}</div>}
      <div className={`video-grid ${kind === "shorts" ? "shorts" : ""}`}>{found.slice(0, shown).map((video) => <VideoCard key={video.id} video={video} onPlay={(v) => watch(v, found)} />)}</div>
      {!found.length && <p className="lead">{kind === "playlists" && !query ? "Playlists could not be loaded. Try again in a minute." : "Nothing here. Try another word or topic."}</p>}
      {found.length > shown && <button className="big-button" onClick={() => setShown(shown + STEP)}>More</button>}
    </main>
  );
}
