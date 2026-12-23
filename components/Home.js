"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CAST } from "../lib/cast";
import { HINDI, LETTERS, NUMBERS } from "../lib/lessons";
import { say, sfx } from "../lib/sound";
import { Character, Drawing, MagicBox } from "./Art";
import { Shelf, VideoCard } from "./Videos";
import { useWorld } from "./World";

const PLACES = [
  { href: "/letters", name: "ABC", spoken: "A B C", colour: "#ff4d5e", art: <span className="glossy">A</span> },
  { href: "/numbers", name: "123", spoken: "One, two, three", colour: "#2f8df6", art: <span className="glossy">3</span> },
  { href: "/hindi", name: "अ आ इ", colour: "#ff8a1f", art: <span className="glossy" lang="hi">अ</span> },
  { href: "/games", name: "Games", colour: "#9a45ea", art: <Drawing name="balloon" /> },
  { href: "/colouring", name: "Colouring", colour: "#f0429c", art: <Drawing name="butterfly" /> },
  { href: "/shapes", name: "Shapes & colours", colour: "#2fa83f", art: <Drawing name="star" /> }
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export default function Home() {
  const { videos, shorts, playlists, watch } = useWorld();
  const [surprise, setSurprise] = useState(null);
  const turn = useRef(0);

  // The box gives a video first, then a letter or number, and so on.
  function openBox() {
    sfx("open");
    const everything = [...videos, ...shorts];
    turn.current += 1;
    if (turn.current % 2 && everything.length) {
      const video = pick(everything);
      setSurprise({ key: turn.current, video });
      say("Look! A video for you!");
    } else {
      const item = pick([...LETTERS, ...NUMBERS.slice(0, 10), ...HINDI]);
      setSurprise({ key: turn.current, item });
      say(...item.say);
    }
  }

  const about = (topic) => (video) => video.topics.includes(topic);
  const left = CAST.filter((_, i) => i % 2 === 0);
  const right = CAST.filter((_, i) => i % 2 === 1);

  return (
    <main>
      <section className="garden">
        <Rainbow />
        <i className="cloud one" /><i className="cloud two" /><i className="cloud three" />
        <h1>What’s in the magic box?</h1>
        <div className="surprise-spot" aria-live="polite">
          {surprise?.video && <div className="surprise video-surprise" key={surprise.key}><VideoCard video={surprise.video} onPlay={(v) => watch(v, videos)} /></div>}
          {surprise?.item && <button className="surprise" key={surprise.key} style={{ "--tint": surprise.item.colour }} onClick={() => say(...surprise.item.say)} lang={surprise.item.lang}><span className="glossy">{surprise.item.glyph}</span><b>{surprise.item.word}</b></button>}
        </div>
        <div className={`cast ${CAST.length > 4 ? "crowd" : ""}`}>
          {left.map((character, i) => <Character key={character.id} character={character} mood="wave" seed={i * 1.7} />)}
          <MagicBox open={!!surprise} onOpen={openBox} />
          {right.map((character, i) => <Character key={character.id} character={character} mood="wave" seed={i * 1.7 + 0.8} />)}
        </div>
      </section>

      <nav className="places" aria-label="Places to play">
        {PLACES.map((place) => (
          <Link key={place.href} href={place.href} className="place" style={{ "--tint": place.colour }} onClick={() => sfx("tap")}>
            <span className="place-art">{place.art}</span>
            <strong>{place.name}</strong>
          </Link>
        ))}
      </nav>

      <div className="screening">
        {videos[0] && (
          <section className="premiere">
            <VideoCard video={videos[0]} badge="New" onPlay={(v) => watch(v, videos)} />
          </section>
        )}
        <Shelf title="New videos" items={videos.slice(1, 16)} />
        <Shelf title="Shorts" items={shorts.slice(0, 24)} />
        <Shelf title="Quiz time" items={videos.filter(about("quiz")).slice(0, 16)} />
        <Shelf title="Songs and rhymes" items={videos.filter(about("songs")).slice(0, 16)} />
        <Shelf title="Watch and colour" items={videos.filter(about("colouring")).slice(0, 16)} />
        {!!playlists.length && <Shelf title="Playlists" items={playlists.map(toPlaylistCard)} />}
        <Link href="/videos" className="big-button all-videos" onClick={() => sfx("tap")}>See every video</Link>
      </div>
    </main>
  );
}

export const toPlaylistCard = ({ id, title, cover }) => ({ id, title, cover, playlist: true, topics: [] });

function Rainbow() {
  const bands = ["#ff4d5e", "#ff9a2e", "#ffd93b", "#4fcf5f", "#38b6ff", "#5b6cf5", "#b05cf0"];
  return (
    <svg className="rainbow" viewBox="0 0 1000 500" aria-hidden="true">
      {bands.map((colour, i) => <path key={colour} d={`M${20 + i * 27} 510A${480 - i * 27} ${480 - i * 27} 0 0 1 ${980 - i * 27} 510`} stroke={colour} />)}
    </svg>
  );
}
