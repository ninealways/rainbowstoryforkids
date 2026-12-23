"use client";

import Link from "next/link";
import { hostFor } from "../lib/cast";
import { sfx } from "../lib/sound";
import { Character, Drawing } from "./Art";
import { TopicShelves } from "./Videos";

const GAMES = [
  { href: "/games/pop", name: "Balloon pop", colour: "#ff4d5e", art: <Drawing name="balloon" /> },
  { href: "/games/match", name: "Find the pairs", colour: "#9a45ea", art: <span className="glossy">?</span> },
  { href: "/games/count", name: "How many?", colour: "#2f8df6", art: <Drawing name="duck" /> }
];

export default function Games() {
  return (
    <main className="page">
      <div className="title-with-host"><Character character={hostFor(4)} mood="wave" /><h1 className="page-title">Games</h1></div>
      <nav className="places three" aria-label="Games">
        {GAMES.map((game) => <Link key={game.href} href={game.href} className="place" style={{ "--tint": game.colour }} onClick={() => sfx("tap")}><span className="place-art">{game.art}</span><strong>{game.name}</strong></Link>)}
      </nav>
      <TopicShelves topic="quiz" name="Quiz" />
    </main>
  );
}
