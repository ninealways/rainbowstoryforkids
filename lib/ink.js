// Turns any of the kit's drawings into a colouring page: the same drawing code runs,
// but fills come out white and outlines come out dark.
const INK = "#2b2138";
const PAPER = "#ffffff";
const NOTHING = "rgba(0,0,0,0)";

function brightness(colour) {
  const parts = colour.startsWith("#")
    ? [1, 3, 5].map((i) => parseInt(colour.length === 4 ? colour[(i + 1) / 2].repeat(2) : colour.slice(i, i + 2), 16))
    : colour.match(/[\d.]+/g).map(Number);
  return { light: parts[0] * 0.3 + parts[1] * 0.6 + parts[2] * 0.1, alpha: parts[3] ?? 1 };
}

function fillFor(colour) {
  if (typeof colour !== "string") return PAPER;
  const { light, alpha } = brightness(colour);
  if (alpha < 1) return NOTHING;
  return light < 106 ? INK : PAPER; // mid-dark flat fills are rims, such as the edge of a trunk
}

function strokeFor(colour, width) {
  if (typeof colour !== "string") return PAPER;
  const { light, alpha } = brightness(colour);
  if (alpha < 1) return NOTHING;
  if (width >= 14) return light < 150 ? INK : PAPER; // thick strokes are arms and tails, not outlines
  return light > 205 ? NOTHING : INK;
}

export function inkOnly(ctx) {
  let stroke = "#000000";
  return new Proxy(ctx, {
    get(target, key) {
      if (key === "stroke") return (...args) => { target.strokeStyle = strokeFor(stroke, target.lineWidth); target.stroke(...args); };
      const value = target[key];
      return typeof value === "function" ? value.bind(target) : value;
    },
    set(target, key, value) {
      if (key === "fillStyle") target.fillStyle = fillFor(value);
      else if (key === "strokeStyle") stroke = value;
      else target[key] = value;
      return true;
    }
  });
}
