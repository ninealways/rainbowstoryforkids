"use client";

import { useEffect, useRef, useState } from "react";
import { COUNTABLES, NUMBERS } from "../../lib/lessons";
import { question } from "../../lib/shuffle";
import { say, sfx } from "../../lib/sound";
import Icon from "../Icon";
import { useWorld } from "../World";
import Finish from "./Finish";
import { Progress } from "./Pop";

const ROUNDS = 6;

export default function Count() {
  const { award } = useWorld();
  const [round, setRound] = useState(null);
  const [score, setScore] = useState(0);
  const [counted, setCounted] = useState([]);
  const [missed, setMissed] = useState([]);
  const [right, setRight] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  function ask(level, last) {
    const most = Math.min(10, 4 + level);
    const next = question(NUMBERS.slice(0, most), 3, last);
    setRound({ ...next, options: next.options.sort((a, b) => a.count - b.count), picture: COUNTABLES[Math.floor(Math.random() * COUNTABLES.length)] });
    setCounted([]);
    setMissed([]);
    setRight(false);
    say("How many?");
  }

  function start() { sfx("tap"); setScore(0); ask(0); }

  function count(i) {
    if (counted.includes(i) || right) return;
    sfx("pop");
    setCounted([...counted, i]);
    say(NUMBERS[counted.length].word);
  }

  function answer(option) {
    if (right || missed.includes(option)) return;
    if (option !== round.answer) {
      sfx("boing");
      setMissed([...missed, option]);
      say("Let's count them!");
      return;
    }
    sfx("open");
    setRight(true);
    setScore(score + 1);
    if (score + 1 === ROUNDS) { award(); return; }
    say(`Yes! ${option.word}!`);
    timer.current = setTimeout(() => ask(score + 1, option), 1500);
  }

  const finished = score === ROUNDS;
  return (
    <main className="page">
      <h1 className="page-title">How many?</h1>
      <div className="sky-stage meadow">
        {!round && <button className="big-button start" onClick={start}><Icon name="play" />Play</button>}
        {round && !finished && (
          <>
            <div className="to-count" key={score + round.picture}>
              {Array.from({ length: round.answer.count }, (_, i) => {
                const place = counted.indexOf(i) + 1;
                return <button key={i} className={place ? "counted" : ""} style={{ "--i": i }} onClick={() => count(i)} aria-label={place ? `Counted ${place}` : "Count this one"}>{round.picture}{!!place && <b>{place}</b>}</button>;
              })}
            </div>
            <div className="answers">
              {round.options.map((option) => <button key={option.id} style={{ "--tint": option.colour }} className={`${missed.includes(option) ? "missed" : ""} ${right && option === round.answer ? "right" : ""}`} onClick={() => answer(option)}>{option.glyph}</button>)}
            </div>
          </>
        )}
        {finished && <Finish game="count" onAgain={start} seed={2} />}
      </div>
      <Progress value={round ? score : 0} total={ROUNDS} />
    </main>
  );
}
