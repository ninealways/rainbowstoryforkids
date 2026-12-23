export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// One answer and some others, in a random order.
export function question(list, choices, last) {
  const answer = shuffle(list.filter((item) => item !== last))[0];
  return { answer, options: shuffle([answer, ...shuffle(list.filter((item) => item !== answer)).slice(0, choices - 1)]) };
}
