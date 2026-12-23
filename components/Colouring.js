"use client";

import { useEffect, useRef, useState } from "react";
import { CAST, CAST_BOX, drawCharacter, loadCastImage } from "../lib/cast";
import { count } from "../lib/count";
import { inkOnly } from "../lib/ink";
import { say, sfx } from "../lib/sound";
import { DRAWINGS, DRAWING_BOX, drawThing } from "./Art";
import Icon from "./Icon";
import { TopicShelves } from "./Videos";
import { useWorld } from "./World";

const SIZE = 900;
const PAINTS = ["#f0303c", "#ff8a1f", "#ffd22e", "#7ed957", "#2fa83f", "#5ad1e8", "#2f8df6", "#9a45ea", "#ff6fb5", "#ffc9a3", "#9b6a3f", "#8f94a8"];

// Every cast member and drawing is a page, so new characters arrive here by themselves.
const PAGES = [
  ...CAST.filter((character) => character.colouring !== false).map((character) => ({ id: character.id, name: character.name, character })),
  ...Object.entries(DRAWINGS).map(([id, name]) => ({ id, name }))
];

async function outline(page, size) {
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const box = page.character ? CAST_BOX : DRAWING_BOX;
  const scale = (size * 0.94) / Math.max(box.width, box.height);
  ctx.setTransform(scale, 0, 0, scale, size / 2 - (box.x + box.width / 2) * scale, size / 2 - (box.y + box.height / 2) * scale);
  if (page.character?.image) {
    await loadCastImage(page.character);
    drawCharacter(ctx, page.character, 0);
    const pixels = ctx.getImageData(0, 0, size, size);
    const { data } = pixels;
    for (let i = 0; i < data.length; i += 4) {
      const dark = data[i] * 0.3 + data[i + 1] * 0.6 + data[i + 2] * 0.1 < 95;
      if (!dark || data[i + 3] < 100) data[i + 3] = 0;
    }
    ctx.putImageData(pixels, 0, 0);
  } else if (page.character) {
    drawCharacter(inkOnly(ctx), page.character, 0.8);
  } else {
    drawThing(inkOnly(ctx), page.id, 0.8);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function Thumb({ page }) {
  const ref = useRef(null);
  useEffect(() => {
    let live = true;
    outline(page, 180).then((canvas) => live && ref.current?.getContext("2d").drawImage(canvas, 0, 0)).catch(() => {});
    return () => { live = false; };
  }, [page]);
  return <canvas ref={ref} width="180" height="180" aria-hidden="true" />;
}

export default function Colouring() {
  const { award } = useWorld();
  const [page, setPage] = useState(PAGES[0]);
  const [paint, setPaint] = useState(PAINTS[0]);
  const [steps, setSteps] = useState(0);
  const view = useRef(null);
  const book = useRef(null);

  useEffect(() => {
    let live = true;
    book.current = null;
    setSteps(0);
    outline(page, SIZE).then((lines) => {
      if (!live) return;
      const { data } = lines.getContext("2d").getImageData(0, 0, SIZE, SIZE);
      const wall = new Uint8Array(SIZE * SIZE);
      for (let i = 0; i < wall.length; i += 1) wall[i] = data[i * 4] < 150 ? 1 : 0;
      const colours = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE }).getContext("2d", { willReadFrequently: true });
      colours.fillStyle = "#fff";
      colours.fillRect(0, 0, SIZE, SIZE);
      book.current = { lines, wall, colours, past: [], rewarded: false };
      show();
    }).catch(() => {});
    return () => { live = false; };
  }, [page]);

  function show() {
    const ctx = view.current.getContext("2d");
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(book.current.colours.canvas, 0, 0);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(book.current.lines, 0, 0);
  }

  function fill(event) {
    if (!book.current) return;
    const { wall, colours, past } = book.current;
    const box = view.current.getBoundingClientRect();
    const x = Math.floor(((event.clientX - box.left) / box.width) * SIZE);
    const y = Math.floor(((event.clientY - box.top) / box.height) * SIZE);
    const start = nearestOpen(wall, x, y);
    if (start < 0) return;

    const before = colours.getImageData(0, 0, SIZE, SIZE);
    const after = new ImageData(new Uint8ClampedArray(before.data), SIZE, SIZE);
    const pixels = new Uint32Array(after.data.buffer);
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(paint.slice(i, i + 2), 16));
    const value = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    const seen = new Uint8Array(wall.length);
    const queue = [start];
    seen[start] = 1;
    while (queue.length) {
      const at = queue.pop();
      const column = at % SIZE;
      pixels[at] = value;
      // Run a little way under the outline so no white edge shows.
      for (let dy = -3; dy <= 3; dy += 3) for (let dx = -3; dx <= 3; dx += 3) {
        const near = at + dy * SIZE + dx;
        if (near >= 0 && near < wall.length && wall[near]) pixels[near] = value;
      }
      if (column > 0) visit(at - 1);
      if (column < SIZE - 1) visit(at + 1);
      if (at >= SIZE) visit(at - SIZE);
      if (at < wall.length - SIZE) visit(at + SIZE);
    }
    function visit(next) { if (!seen[next] && !wall[next]) { seen[next] = 1; queue.push(next); } }

    past.push(before);
    if (past.length > 12) past.shift();
    colours.putImageData(after, 0, 0);
    sfx("pop");
    show();
    setSteps(steps + 1);
    if (steps + 1 >= 6 && !book.current.rewarded) { book.current.rewarded = true; award(); count("done", "colouring"); }
  }

  function undo() {
    const last = book.current?.past.pop();
    if (!last) return;
    sfx("tap");
    book.current.colours.putImageData(last, 0, 0);
    show();
    setSteps(Math.max(0, steps - 1));
  }

  function save() {
    view.current.toBlob((blob) => {
      const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${page.id}-colouring.png` });
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  }

  return (
    <main className="page">
      <h1 className="page-title">Colouring</h1>
      <div className="easel">
        <canvas ref={view} width={SIZE} height={SIZE} onClick={fill} role="img" aria-label={`Colour in ${page.name}. Tap a part to fill it.`} />
        <div className="easel-tools">
          <div className="paints" role="group" aria-label="Paints">
            {PAINTS.map((value, i) => <button key={value} style={{ background: value }} aria-label={`Paint ${i + 1}`} aria-pressed={value === paint} onClick={() => { sfx("tap"); setPaint(value); }} />)}
          </div>
          <div className="easel-buttons">
            <button className="round" onClick={undo} disabled={!steps} aria-label="Undo"><Icon name="undo" /></button>
            <button className="round" onClick={save} aria-label="Save picture"><Icon name="save" /></button>
          </div>
        </div>
      </div>
      <div className="pages" role="group" aria-label="Pick a picture">
        {PAGES.map((other) => <button key={other.id} aria-label={other.name} aria-pressed={other === page} onClick={() => { sfx("tap"); say(other.name); setPage(other); }}><Thumb page={other} /></button>)}
      </div>
      <TopicShelves topic="colouring" name="Colouring" />
    </main>
  );
}

function nearestOpen(wall, x, y) {
  for (let reach = 0; reach < 16; reach += 1) {
    for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) {
      const column = x + dx;
      const row = y + dy;
      if (column < 0 || row < 0 || column >= SIZE || row >= SIZE) continue;
      if (!wall[row * SIZE + column]) return row * SIZE + column;
    }
  }
  return -1;
}
