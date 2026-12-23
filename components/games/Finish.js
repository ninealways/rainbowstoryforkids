"use client";

import Link from "next/link";
import { useEffect } from "react";
import { hostFor } from "../../lib/cast";
import { count } from "../../lib/count";
import { Character } from "../Art";
import Icon from "../Icon";

export default function Finish({ game, onAgain, seed = 0 }) {
  useEffect(() => count("done", game), [game]);
  return (
    <div className="finish">
      <div className="finish-cast"><Character character={hostFor(seed)} mood="cheer" /><Character character={hostFor(seed + 1)} mood="cheer" seed={0.8} /></div>
      <h2>You did it!</h2>
      <div className="lesson-actions">
        <button className="big-button" onClick={onAgain}><Icon name="again" />Play again</button>
        <Link className="big-button pink" href="/games">More games</Link>
      </div>
    </div>
  );
}
