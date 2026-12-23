"use client";

import { useEffect, useRef, useState } from "react";
import { hostFor } from "../lib/cast";
import { count } from "../lib/count";
import { HINDI, LETTERS, NUMBERS } from "../lib/lessons";
import { say, sfx } from "../lib/sound";
import { Character, LessonDrawing } from "./Art";
import Icon from "./Icon";
import TracePad from "./TracePad";
import { TopicShelves, VideoCard } from "./Videos";
import { useWorld } from "./World";

const LESSONS = {
  letters: { title: "ABC", items: LETTERS, host: 0, shelf: "ABC" },
  hindi: { title: "अ आ इ", items: HINDI, host: 1, shelf: "Hindi" },
  numbers: { title: "123", items: NUMBERS, host: 2, shelf: "Number" }
};

export default function Lesson({ topic }) {
  const { title, items, host, shelf } = LESSONS[topic];
  const { award, videos, shorts, watch } = useWorld();
  const [index, setIndex] = useState(0);
  const [tracing, setTracing] = useState(false);
  const [talking, setTalking] = useState(false);
  const strip = useRef(null);
  const item = items[index];

  useEffect(() => {
    const wanted = decodeURIComponent(window.location.hash.slice(1));
    const found = items.findIndex((other) => other.id === wanted);
    if (found > 0) setIndex(found);
  }, [items]);

  useEffect(() => {
    const row = strip.current;
    const button = row.children[index];
    row.scrollTo({ left: button.offsetLeft - row.clientWidth / 2 + button.clientWidth / 2, behavior: "smooth" });
  }, [index]);

  async function speak(chosen) {
    count(topic, chosen.id);
    setTalking(true);
    await say(...chosen.say);
    setTalking(false);
  }

  function choose(next) {
    const wrapped = (next + items.length) % items.length;
    sfx("tap");
    setIndex(wrapped);
    window.history.replaceState(null, "", `#${items[wrapped].id}`);
    speak(items[wrapped]);
  }

  const own = topic === "letters" ? [...videos, ...shorts].filter((video) => video.letter === item.id) : [];

  return (
    <main className="page">
      <h1 className="page-title">{title}</h1>
      <div className="lesson" style={{ "--tint": item.colour }}>
        <button className="round prev" onClick={() => choose(index - 1)} aria-label="Previous"><Icon name="back" /></button>
        <div className="lesson-glyph">
          {tracing
            ? <TracePad key={item.id} glyph={item.glyph} onDone={() => { award(); count("done", "tracing"); }} />
            : <button className="glyph-button" onClick={() => speak(item)} aria-label={`Hear ${item.glyph}`} lang={item.lang}>
                <span className="glossy" key={item.id}>{item.glyph}{item.small && <small>{item.small}</small>}</span>
              </button>}
        </div>
        <div className="lesson-picture" key={item.id}>
          {item.drawing ? <LessonDrawing name={item.drawing} word={item.word} /> : item.count ? <Counters item={item} /> : (
            <button className="picture" onClick={() => speak(item)} aria-label={`Hear ${item.word}`}>{item.picture}</button>
          )}
          <p className="word" lang={item.lang}>{item.word}{(item.hindi || item.english) && <span lang={item.hindi ? "hi" : "en"}>{item.hindi || item.english}</span>}</p>
        </div>
        <button className="round next" onClick={() => choose(index + 1)} aria-label="Next"><Icon name="next" /></button>
        <div className="lesson-actions">
          <button className="big-button" onClick={() => speak(item)}><Icon name="sound" />Hear it</button>
          <button className="big-button pink" onClick={() => setTracing(!tracing)} aria-pressed={tracing}><Icon name={tracing ? "close" : "pencil"} />{tracing ? "Stop tracing" : "Trace it"}</button>
        </div>
        <Character character={hostFor(host)} mood={talking ? "talk" : "idle"} className="host" />
      </div>
      <nav className="strip" ref={strip} aria-label="Pick one">
        {items.map((other, i) => (
          <button key={other.id} style={{ "--tint": other.colour }} aria-current={i === index} onClick={() => choose(i)} lang={other.lang}>{other.glyph}</button>
        ))}
      </nav>
      {!!own.length && (
        <section className="shelf own-videos">
          <h2>Watch {item.glyph}</h2>
          <div className="shelf-row mixed">{own.map((video) => <VideoCard key={video.id} video={video} onPlay={(v) => watch(v, own)} />)}</div>
        </section>
      )}
      <TopicShelves topic={topic} name={shelf} />
    </main>
  );
}

// Tap each thing to count it out loud.
function Counters({ item }) {
  const [counted, setCounted] = useState([]);
  const columns = item.count <= 4 ? 2 : item.count <= 9 ? 3 : item.count <= 16 ? 4 : 5;
  function tap(i) {
    if (counted.includes(i)) return;
    setCounted([...counted, i]);
    sfx("pop");
    say(String(counted.length + 1));
  }
  return (
    <div className="counters" style={{ gridTemplateColumns: `repeat(${item.count === 1 ? 1 : columns}, 1fr)` }}>
      {Array.from({ length: item.count }, (_, i) => {
        const place = counted.indexOf(i) + 1;
        return <button key={i} className={place ? "counted" : ""} onClick={() => tap(i)} aria-label={place ? `Counted ${place}` : "Count this one"}>{item.picture}{!!place && <b>{place}</b>}</button>;
      })}
    </div>
  );
}
