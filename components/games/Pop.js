"use client";

import { useEffect, useRef, useState } from "react";
import { COLOURS, HINDI, LETTERS, NUMBERS, RAINBOW } from "../../lib/lessons";
import { question } from "../../lib/shuffle";
import { say, sfx } from "../../lib/sound";
import Icon from "../Icon";
import { useWorld } from "../World";
import Finish from "./Finish";

const ROUNDS = 8;
const SETS = {
  ABC: { items: LETTERS, ask: (i) => [`Pop the letter ${i.glyph}!`], wrong: (i) => [`That is ${i.glyph}.`] },
  "123": { items: NUMBERS, ask: (i) => [`Pop number ${i.word}!`], wrong: (i) => [`That is ${i.word}.`] },
  "अ आ इ": { items: HINDI, ask: (i) => [i.say[0]], wrong: (i) => [i.say[0]] },
  Colours: { items: COLOURS, ask: (i) => [`Pop the ${i.name} balloon!`], wrong: (i) => [`That is ${i.name}.`] }
};

export default function Pop() {
  const { award } = useWorld();
  const [set, setSet] = useState("ABC");
  const [round, setRound] = useState(null);
  const [score, setScore] = useState(0);
  const [popped, setPopped] = useState(null);
  const [missed, setMissed] = useState([]);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  function ask(name, last) {
    const next = question(SETS[name].items, 4, last);
    setRound(next);
    setPopped(null);
    setMissed([]);
    say(...SETS[name].ask(next.answer));
  }

  function start(name) {
    clearTimeout(timer.current);
    sfx("tap");
    setSet(name);
    setScore(0);
    ask(name);
  }

  function pop(item) {
    if (popped || missed.includes(item)) return;
    if (item !== round.answer) {
      sfx("boing");
      setMissed([...missed, item]);
      say(...SETS[set].wrong(item), ...SETS[set].ask(round.answer));
      return;
    }
    sfx("pop");
    setPopped(item);
    setScore(score + 1);
    if (score + 1 === ROUNDS) award();
    else timer.current = setTimeout(() => ask(set, item), 950);
  }

  const colours = set === "Colours";
  return (
    <main className="page">
      <h1 className="page-title">Balloon pop</h1>
      <div className="tabs" role="group" aria-label="What to pop">{["ABC", "123", "अ आ इ", "Colours"].map((name) => <button key={name} aria-pressed={!!round && set === name} onClick={() => start(name)}>{name}</button>)}</div>
      <div className="sky-stage">
        {!round && <button className="big-button start" onClick={() => start(set)}><Icon name="play" />Play</button>}
        {round && score < ROUNDS && (
          <>
            <button className="ask" onClick={() => say(...SETS[set].ask(round.answer))}><Icon name="sound" />Pop {colours ? round.answer.name : <b lang={round.answer.lang}>{round.answer.glyph}</b>}</button>
            <div className="balloons" key={score}>
              {round.options.map((item, i) => {
                const paint = colours ? item.value : RAINBOW[(i * 2 + score) % 7];
                return (
                  <button key={item.id || item.name} className={`balloon ${popped === item ? "popped" : ""} ${missed.includes(item) ? "missed" : ""}`} style={{ "--tint": paint, "--i": i }} onClick={() => pop(item)} aria-label={colours ? `${item.name} balloon` : `Balloon ${item.glyph}`} lang={item.lang}>
                    <svg viewBox="0 0 140 230" aria-hidden="true"><path className="string" d="M70 160q14 18 0 36t0 32" /><path d="M58 172 70 154l12 18Z" /><path d="M70 158C30 144 6 108 8 68 10 30 36 8 70 8s60 22 62 60c2 40-22 76-62 90Z" /><path className="shine" d="M34 40q8-14 20-17" /></svg>
                    {!colours && <span>{item.glyph}</span>}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {round && score === ROUNDS && <Finish game="pop" onAgain={() => start(set)} />}
      </div>
      <Progress value={round ? score : 0} total={ROUNDS} />
    </main>
  );
}

export function Progress({ value, total }) {
  return <div className="dots" role="img" aria-label={`${value} of ${total} done`}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < value ? "on" : ""} />)}</div>;
}
