"use client";

import { useEffect, useRef } from "react";

// Runs a drawing in a fixed box of units, sharp at any size, and only while it can be seen.
export function useCanvas(box, draw) {
  const ref = useRef(null);
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    let visible = false;
    const start = performance.now();

    function paint(now) {
      const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!width) return;
      const height = Math.round((width * box.height) / box.width);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const scale = width / box.width;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale);
      latest.current(ctx, still ? 6 : (now - start) / 1000);
    }

    function loop(now) {
      if (!visible) return;
      if (now - last > (still ? 400 : 30)) { last = now; paint(now); }
      frame = requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      visible = entry.isIntersecting;
      if (visible) frame = requestAnimationFrame(loop);
    });
    observer.observe(canvas);
    return () => { visible = false; observer.disconnect(); cancelAnimationFrame(frame); };
  }, [box]);

  return ref;
}
