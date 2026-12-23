import { HANDS, golu, lidAt, miku } from "./art/kit";

/*
  THE CAST. Add a character here and it joins the whole site: the garden on the
  home page, the lesson hosts, the cheering at the end of a game, and the colouring book.

  A character needs an id, a name, a colour, and ONE of:
    draw   a drawing function from the video kit: draw(ctx, seconds, pose)
    image  a picture in /public with a clear background, e.g. "/cast/tara.png"

  A picture needs dark outlines to make a good colouring page. If it has none,
  add  colouring: false  to leave it out of the colouring book.
*/
export const CAST = [
  { id: "golu", name: "Golu", color: "#38b6ff", draw: golu },
  { id: "miku", name: "Miku", color: "#f0429c", draw: miku }
];

// Hosts are shared out in turn, however many characters there are.
export const hostFor = (index) => CAST[index % CAST.length];

// Characters are drawn around (0,0). This is the space one needs with its arms up.
export const CAST_BOX = { x: -150, y: -152, width: 300, height: 268 };

function pose(mood, t, seed) {
  const mouth = mood === "talk" ? 0.35 + Math.abs(Math.sin(t * 11)) * 0.6 : mood === "cheer" ? 1 : 0.45;
  const wave = Math.sin(t * 9) * 9;
  const hands = {
    cheer: [-84, -34 + wave, 84, -34 - wave],
    wave: [-60, 66, 92 + wave, -40],
    talk: [-60, 66, 74, 10 + wave * 0.6]
  }[mood] || HANDS.rest;
  return { hands, mouth, lid: lidAt(t, seed), eyes: mood === "cheer" ? "joy" : "open", flap: mood === "cheer" ? 1 : 0 };
}

const images = {};
export function loadCastImage(character) {
  if (!character.image) return Promise.resolve(null);
  images[character.id] ||= new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => { image.ready = true; images[character.id].image = image; resolve(image); };
    image.onerror = reject;
    image.src = character.image;
  });
  return images[character.id];
}

export function drawCharacter(ctx, character, t, mood = "idle", seed = 0) {
  const hop = mood === "cheer" ? Math.abs(Math.sin(t * 7)) * 22 : 0;
  ctx.save();
  ctx.translate(0, -hop);
  if (character.draw) {
    character.draw(ctx, t + seed, pose(mood, t, seed));
  } else {
    const image = images[character.id]?.image;
    if (image) {
      const scale = Math.min(220 / image.width, 240 / image.height);
      const squash = 1 + Math.sin(t * (mood === "talk" ? 11 : 2.6) + seed) * (mood === "talk" ? 0.025 : 0.012);
      ctx.translate(0, 110);
      ctx.rotate(mood === "wave" ? Math.sin(t * 8) * 0.06 : 0);
      ctx.scale(scale / squash, scale * squash);
      ctx.drawImage(image, -image.width / 2, -image.height);
    }
  }
  ctx.restore();
}
