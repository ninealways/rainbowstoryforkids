"use client";

import { useEffect, useRef, useState } from "react";
import { LETTERS } from "../../lib/lessons";
import { shuffle } from "../../lib/shuffle";
import { say, sfx } from "../../lib/sound";
import { useWorld } from "../World";
import Finish from "./Finish";

const PAIRS = 6;
const deal = () => shuffle(shuffle(LETTERS).slice(0, PAIRS).flatMap((item) => [{ key: `${item.id}-letter`, item, face: "glyph" }, { key: `${item.id}-picture`, item, face: "picture" }]));

export default function Match() {
  const { award } = useWorld();
  const [cards, setCards] = useState([]);
  const [open, setOpen] = useState([]);
  const [found, setFound] = useState([]);
  const timer = useRef(0);
  useEffect(() => { setCards(deal()); return () => clearTimeout(timer.current); }, []);

  function turn(card) {
    if (open.length === 2 || open.includes(card) || found.includes(card.item.id)) return;
    sfx("tap");
    const now = [...open, card];
    setOpen(now);
    if (now.length === 1) { say(card.face === "glyph" ? card.item.glyph : card.item.word); return; }
    if (now[0].item === card.item) {
      const matched = [...found, card.item.id];
      timer.current = setTimeout(() => {
        sfx("open");
        setFound(matched);
        setOpen([]);
        if (matched.length === PAIRS) award();
        else say(`${card.item.glyph} for ${card.item.word}!`);
      }, 450);
    } else {
      say(card.face === "glyph" ? card.item.glyph : card.item.word);
      timer.current = setTimeout(() => setOpen([]), 1300);
    }
  }

  function again() { setFound([]); setOpen([]); setCards(deal()); }

  return (
    <main className="page">
      <h1 className="page-title">Find the pairs</h1>
      {found.length === PAIRS ? <Finish game="match" onAgain={again} seed={1} /> : (
        <div className="cards">
          {cards.map((card, i) => {
            const up = open.includes(card) || found.includes(card.item.id);
            return (
              <button key={card.key} className={`card ${up ? "up" : ""} ${found.includes(card.item.id) ? "found" : ""}`} style={{ "--tint": card.item.colour }} onClick={() => turn(card)} aria-label={up ? (card.face === "glyph" ? card.item.glyph : card.item.word) : `Card ${i + 1}`}>
                <span className="card-back" aria-hidden="true">?</span>
                <span className={`card-face ${card.face}`} aria-hidden="true">{card.item[card.face]}</span>
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}
