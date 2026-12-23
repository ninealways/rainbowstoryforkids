"use client";

import Link from "next/link";
import { say, sfx } from "../lib/sound";
import { DRAWINGS, Drawing } from "./Art";
import Icon from "./Icon";
import { STARS_PER_STICKER, STICKERS, useWorld } from "./World";

export default function Stickers() {
  const { stars } = useWorld();
  const won = Math.floor(stars / STARS_PER_STICKER);
  return (
    <main className="page">
      <h1 className="page-title">My stickers</h1>
      <p className="lead"><Icon name="star" /> {stars} {stars === 1 ? "star" : "stars"}. {won < STICKERS.length ? `Win ${STARS_PER_STICKER} stars for a new sticker.` : "You have every sticker!"}</p>
      <div className="stickers">
        {STICKERS.map((id, i) => i < won
          ? <button key={id} className="sticker" onClick={() => { sfx("pop"); say(DRAWINGS[id]); }} aria-label={DRAWINGS[id]}><Drawing name={id} /></button>
          : <span key={id} className="sticker locked" role="img" aria-label="Sticker still to win"><Drawing name={id} /></span>)}
      </div>
      <Link href="/games" className="big-button">Play a game</Link>
    </main>
  );
}
