"use client";

import { useEffect, useRef, useState } from "react";
import { A, O, cart } from "../lib/art/kit";
import { CAST_BOX, drawCharacter, loadCastImage } from "../lib/cast";
import { say, sfx } from "../lib/sound";
import { useCanvas } from "./useCanvas";

// A member of the cast. Tap to say hello.
export function Character({ character, mood = "idle", seed = 0, className = "" }) {
  const [greeting, setGreeting] = useState(false);
  const timer = useRef(0);
  useEffect(() => {
    loadCastImage(character).catch(() => {});
    return () => clearTimeout(timer.current);
  }, [character]);
  const ref = useCanvas(CAST_BOX, (ctx, t) => drawCharacter(ctx, character, t, greeting ? "cheer" : mood, seed));

  function greet() {
    sfx("tap");
    say(`Hello! I am ${character.name}!`);
    setGreeting(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setGreeting(false), 2200);
  }

  return (
    <button className={`character ${className}`} onClick={greet} aria-label={`Say hello to ${character.name}`}>
      <canvas ref={ref} style={{ aspectRatio: `${CAST_BOX.width} / ${CAST_BOX.height}` }} />
    </button>
  );
}

// Small friends and things from the kit: used for stickers and colouring pages.
export const DRAWINGS = {
  butterfly: "Butterfly", fish: "Fish", kitten: "Kitten", star: "Star", turtle: "Turtle", duck: "Duck", mango: "Mango",
  parrot: "Parrot", lotus: "Lotus", kite: "Kite", balloon: "Balloon", banana: "Banana"
};
export const DRAWING_BOX = { x: -128, y: -122, width: 256, height: 256 };

export function drawThing(ctx, name, t, joy = false) {
  const lift = { balloon: -26, kite: -22, lotus: 20, turtle: -4 }[name] || 0;
  ctx.save();
  ctx.translate(name === "turtle" ? 4 : 0, lift);
  const size = name === "kite" || name === "balloon" ? 0.92 : 1;
  ctx.scale(size, size);
  A[name](ctx, t, { i: 0, joy });
  ctx.restore();
}

export function Drawing({ name, joy = false, className = "" }) {
  const ref = useCanvas(DRAWING_BOX, (ctx, t) => drawThing(ctx, name, t, joy));
  return <canvas ref={ref} className={className} style={{ aspectRatio: "1" }} aria-hidden="true" />;
}

// The moving picture that goes with a Hindi letter, exactly as it is in the lesson video.
const LESSON_BOX = { x: 960, y: 75, width: 780, height: 780 };
const SCENE = { pop: 0, act1: 1.6, speak: 2.6, talk: 2.6, line2: 6, t1: 7 };

export function LessonDrawing({ name, word }) {
  const [, replay] = useState(0);
  const from = useRef(null);
  useEffect(() => { from.current = null; }, [name]);
  const ref = useCanvas(LESSON_BOX, (ctx, t) => {
    from.current ??= t;
    const now = t - from.current;
    if (now > 0.02) O[name](ctx, now, now - SCENE.act1, SCENE);
  });
  return (
    <button className="lesson-drawing" aria-label={`Play the ${word} picture again`} onClick={() => { sfx("pop"); from.current = null; replay((n) => n + 1); }}>
      <canvas ref={ref} style={{ aspectRatio: "1" }} />
    </button>
  );
}

const CART_BOX = { x: -135, y: -175, width: 270, height: 290 };

export function MagicBox({ open, onOpen }) {
  const amount = useRef(0);
  const ref = useCanvas(CART_BOX, (ctx, t) => {
    amount.current += ((open ? 1 : 0) - amount.current) * 0.22;
    cart(ctx, t, { open: amount.current, sq: open ? 0 : Math.max(0, Math.sin(t * 2.2) - 0.86) * 0.45 });
  });
  return (
    <button className="magic-box" onClick={onOpen} aria-label="Open the magic box">
      <canvas ref={ref} style={{ aspectRatio: `${CART_BOX.width} / ${CART_BOX.height}` }} />
    </button>
  );
}
