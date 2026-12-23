"use client";

import { useState } from "react";
import { hostFor } from "../lib/cast";
import { COLOURS, SHAPES } from "../lib/lessons";
import { say, sfx } from "../lib/sound";
import { Character } from "./Art";
import { TopicShelves } from "./Videos";

export default function Shapes() {
  const [shape, setShape] = useState(SHAPES[4]);
  const [colour, setColour] = useState(COLOURS[2]);
  const [talking, setTalking] = useState(false);

  async function show(nextShape, nextColour) {
    sfx("pop");
    setShape(nextShape);
    setColour(nextColour);
    setTalking(true);
    await say(`${nextColour.name} ${nextShape.name}`);
    setTalking(false);
  }

  return (
    <main className="page">
      <h1 className="page-title">Shapes &amp; colours</h1>
      <div className="shape-stage">
        <Character character={hostFor(3)} mood={talking ? "talk" : "idle"} />
        <button className="shape-big" onClick={() => show(shape, colour)} aria-label={`Hear ${colour.name} ${shape.name}`}>
          <svg viewBox="-10 -10 220 220" key={shape.name}><path d={shape.path} style={{ fill: colour.value }} /></svg>
          <strong>{colour.name} {shape.name}</strong>
        </button>
      </div>
      <div className="paints" role="group" aria-label="Colours">
        {COLOURS.map((other) => <button key={other.name} style={{ background: other.value }} aria-label={other.name} aria-pressed={other === colour} onClick={() => show(shape, other)} />)}
      </div>
      <div className="shape-row" role="group" aria-label="Shapes">
        {SHAPES.map((other) => <button key={other.name} aria-label={other.name} aria-pressed={other === shape} onClick={() => show(other, colour)}><svg viewBox="-10 -10 220 220"><path d={other.path} style={{ fill: colour.value }} /></svg></button>)}
      </div>
      <TopicShelves topic="shapes" name="Shape and colour" />
    </main>
  );
}
