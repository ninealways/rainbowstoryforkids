"use client";

import { useEffect, useRef, useState } from "react";
import { count } from "../lib/count";
import Icon from "./Icon";
import { VideoCard } from "./Videos";

const YOUTUBE = "https://www.youtube-nocookie.com";

// Videos play inside the site. When one ends, our own "what next" covers YouTube's suggestions.
export default function Player({ item, list, onChange, onClose }) {
  const dialog = useRef(null);
  const frame = useRef(null);
  const [ended, setEnded] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    document.documentElement.classList.add("no-scroll");
    return () => { node.close(); document.documentElement.classList.remove("no-scroll"); };
  }, []);

  useEffect(() => count("video", item.id), [item.id]);

  useEffect(() => {
    setEnded(false);
    function listen(event) {
      if (event.origin !== YOUTUBE || event.source !== frame.current?.contentWindow) return;
      try {
        const data = JSON.parse(event.data);
        const state = data.event === "onStateChange" ? data.info : data.info?.playerState;
        if (state === 0 && !item.playlist) setEnded(true);
      } catch { /* Not a player message. */ }
    }
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [item, run]);

  const position = list.findIndex((other) => other.id === item.id);
  const next = [...list.slice(position + 1), ...list.slice(0, Math.max(position, 0))].slice(0, 3);
  const options = "autoplay=1&rel=0&playsinline=1&iv_load_policy=3&enablejsapi=1";
  const src = item.playlist ? `${YOUTUBE}/embed/videoseries?list=${item.id}&${options}` : `${YOUTUBE}/embed/${item.id}?${options}`;

  return (
    <dialog ref={dialog} className="player" aria-label={item.title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className={`player-body ${item.short ? "tall" : ""}`}>
        <div className="player-bar">
          <strong>{item.title}</strong>
          <button className="round" onClick={onClose} aria-label="Close video"><Icon name="close" /></button>
        </div>
        {ended ? (
          <div className="player-next">
            <button className="big-button" onClick={() => { setEnded(false); setRun(run + 1); }}><Icon name="again" />Watch again</button>
            {!!next.length && <div className="next-row">{next.map((video) => <VideoCard key={video.id} video={video} onPlay={onChange} />)}</div>}
          </div>
        ) : (
          <div className="player-frame">
            <iframe key={`${item.id}-${run}`} ref={frame} src={src} title={item.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen
              onLoad={() => frame.current?.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1 }), YOUTUBE)} />
          </div>
        )}
      </div>
    </dialog>
  );
}
