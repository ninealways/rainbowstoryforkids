"use client";

import { useEffect, useRef, useState } from "react";
import { sfx } from "../lib/sound";
import Icon from "./Icon";

const SIZE = 640;
const ENOUGH = 0.86;
const RAINBOW = ["#ff4d5e", "#ff9a2e", "#ffd22e", "#4fcf5f", "#38b6ff", "#5b6cf5", "#b05cf0"];

// Paint inside a letter with a finger. Works for any letter in any script the font has.
export default function TracePad({ glyph, onDone }) {
  const view = useRef(null);
  const work = useRef(null);
  const [progress, setProgress] = useState(0);
  const [round, setRound] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let live = true;
    work.current = null;
    setProgress(0);
    const family = getComputedStyle(document.body).fontFamily;
    document.fonts.load(`700 100px ${family}`, glyph).catch(() => {}).then(() => {
      if (!live) return;
      const layer = () => Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE }).getContext("2d", { willReadFrequently: true });
      const mask = layer();
      mask.font = `700 100px ${family}`;
      const box = mask.measureText(glyph);
      const width = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
      const height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
      const scale = Math.min((SIZE * 0.8) / width, (SIZE * 0.8) / height);
      mask.font = `700 ${100 * scale}px ${family}`;
      mask.fillText(glyph, (SIZE - width * scale) / 2 + box.actualBoundingBoxLeft * scale, (SIZE - height * scale) / 2 + box.actualBoundingBoxAscent * scale);
      work.current = { mask, paint: layer(), last: null, finished: false, moves: 0, total: covered(mask) };
      show();
    });
    return () => { live = false; };
  }, [glyph, round]);

  function covered(layer) {
    const { data } = layer.getImageData(0, 0, SIZE, SIZE);
    let count = 0;
    for (let y = 0; y < SIZE; y += 5) for (let x = 0; x < SIZE; x += 5) if (data[(y * SIZE + x) * 4 + 3] > 120) count += 1;
    return count;
  }

  function show() {
    const { mask, paint } = work.current;
    const ctx = view.current.getContext("2d");
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.globalAlpha = 0.16;
    ctx.drawImage(mask.canvas, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(paint.canvas, 0, 0);
  }

  function point(event) {
    const box = view.current.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * SIZE, ((event.clientY - box.top) / box.height) * SIZE];
  }

  function stroke(to) {
    const { mask, paint, last } = work.current;
    const colour = paint.createLinearGradient(0, SIZE * 0.08, SIZE * 0.3, SIZE * 0.92);
    RAINBOW.forEach((value, i) => colour.addColorStop(i / 6, value));
    paint.globalCompositeOperation = "source-over";
    paint.strokeStyle = colour;
    paint.lineWidth = 78;
    paint.lineCap = paint.lineJoin = "round";
    paint.beginPath();
    paint.moveTo(...(last || to));
    paint.lineTo(to[0] + 0.1, to[1]);
    paint.stroke();
    paint.globalCompositeOperation = "destination-in";
    paint.drawImage(mask.canvas, 0, 0);
    work.current.last = to;
    show();
  }

  function check() {
    const state = work.current;
    if (state.finished) return;
    const amount = covered(state.paint) / state.total;
    setProgress(Math.min(1, amount / ENOUGH));
    if (amount >= ENOUGH) {
      state.finished = true;
      state.last = null;
      state.paint.globalCompositeOperation = "source-over";
      done.current?.();
    }
  }

  return (
    <div className="trace">
      <canvas ref={view} width={SIZE} height={SIZE} role="img" aria-label={`Trace ${glyph} with your finger`}
        onPointerDown={(e) => { if (!work.current || work.current.finished) return; e.currentTarget.setPointerCapture(e.pointerId); sfx("tap"); stroke(point(e)); }}
        onPointerMove={(e) => { if (!work.current?.last) return; stroke(point(e)); if ((work.current.moves += 1) % 8 === 0) check(); }}
        onPointerUp={() => { if (work.current?.last) { work.current.last = null; check(); } }}
        onPointerCancel={() => { if (work.current) work.current.last = null; }} />
      <div className="trace-bar">
        <span className="meter" role="progressbar" aria-label="How much is traced" aria-valuenow={Math.round(progress * 100)}><i style={{ width: `${progress * 100}%` }} /></span>
        <button className="round" onClick={() => setRound(round + 1)} aria-label="Start again"><Icon name="again" /></button>
      </div>
    </div>
  );
}
