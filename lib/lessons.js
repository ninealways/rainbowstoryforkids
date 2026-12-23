export const RAINBOW = ["#ff4d5e", "#ff9a2e", "#ffc81f", "#4fcf5f", "#38b6ff", "#5b6cf5", "#b05cf0"];
export const colourFor = (index) => RAINBOW[index % RAINBOW.length];

// The same words as the channel's A to Z Shorts wherever there is a clear picture for them.
export const LETTERS = [
  ["A", "Apple", "🍎"], ["B", "Ball", "⚽"], ["C", "Cat", "🐱"], ["D", "Dog", "🐶"], ["E", "Elephant", "🐘"],
  ["F", "Fish", "🐟"], ["G", "Grapes", "🍇"], ["H", "Hen", "🐔"], ["I", "Ice cream", "🍦"], ["J", "Juice", "🧃"],
  ["K", "Kite", "🪁"], ["L", "Lion", "🦁"], ["M", "Monkey", "🐵"], ["N", "Nest", "🪺"], ["O", "Orange", "🍊"],
  ["P", "Peacock", "🦚"], ["Q", "Queen", "👸"], ["R", "Rabbit", "🐰"], ["S", "Ship", "🚢"], ["T", "Tiger", "🐯"],
  ["U", "Umbrella", "☂️"], ["V", "Van", "🚐"], ["W", "Watch", "⌚"], ["X", "X-mas tree", "🎄"], ["Y", "Yo-yo", "🪀"],
  ["Z", "Zebra", "🦓"]
].map(([glyph, word, picture], i) => ({
  id: glyph, glyph, small: glyph.toLowerCase(), word, picture, colour: colourFor(i),
  say: [`${glyph}.`, `${glyph} for ${word}`]
}));

export const HINDI = [
  ["अ", "अनार", "anar", "Pomegranate"], ["आ", "आम", "aam", "Mango"], ["इ", "इमली", "imli", "Tamarind"],
  ["ई", "ईख", "eekh", "Sugarcane"], ["उ", "उल्लू", "ullu", "Owl"], ["ऊ", "ऊन", "oon", "Wool"],
  ["ऋ", "ऋषि", "rishi", "Sage"], ["ए", "एड़ी", "edi", "Heel"], ["ऐ", "ऐनक", "ainak", "Glasses"],
  ["ओ", "ओखली", "okhli", "Mortar"], ["औ", "औरत", "aurat", "Woman"], ["अं", "अंगूर", "angoor", "Grapes"],
  ["अः", "विसर्ग", "visarg", "Visarga"]
].map(([glyph, word, drawing, english], i) => ({
  id: drawing, glyph, word, drawing, english, colour: colourFor(i), lang: "hi",
  say: [{ clip: `/voice/hindi/${drawing}.m4a` }, { clip: `/voice/hindi/${drawing}-word.m4a` }]
}));

const NUMBER_WORDS = [
  ["One", "एक"], ["Two", "दो"], ["Three", "तीन"], ["Four", "चार"], ["Five", "पाँच"], ["Six", "छह"], ["Seven", "सात"],
  ["Eight", "आठ"], ["Nine", "नौ"], ["Ten", "दस"], ["Eleven", "ग्यारह"], ["Twelve", "बारह"], ["Thirteen", "तेरह"],
  ["Fourteen", "चौदह"], ["Fifteen", "पंद्रह"], ["Sixteen", "सोलह"], ["Seventeen", "सत्रह"], ["Eighteen", "अठारह"],
  ["Nineteen", "उन्नीस"], ["Twenty", "बीस"]
];
export const COUNTABLES = ["🍎", "🐟", "🎈", "🦋", "⭐", "🌼", "🐥", "🍓", "🚗", "🍌"];

export const NUMBERS = NUMBER_WORDS.map(([word, hindi], i) => ({
  id: String(i + 1), glyph: String(i + 1), count: i + 1, word, hindi, picture: COUNTABLES[i % COUNTABLES.length],
  colour: colourFor(i), say: [word, { text: hindi, lang: "hi-IN" }]
}));

export const COLOURS = [
  ["Red", "#f0303c"], ["Orange", "#ff8a1f"], ["Yellow", "#ffd22e"], ["Green", "#2fa83f"], ["Blue", "#2f8df6"],
  ["Purple", "#9a45ea"], ["Pink", "#ff6fb5"], ["Brown", "#9b6a3f"]
].map(([name, value]) => ({ name, value }));

// Drawn in a 200 x 200 box.
export const SHAPES = [
  ["Circle", "M100 14a86 86 0 1 0 .1 0Z"],
  ["Square", "M22 22H178V178H22Z"],
  ["Triangle", "M100 18L186 174H14Z"],
  ["Rectangle", "M10 48H190V152H10Z"],
  ["Star", "M100 10L125 72L192 77L141 120L157 186L100 150L43 186L59 120L8 77L75 72Z"],
  ["Heart", "M100 182C-34 92 34-8 100 52C166-8 234 92 100 182Z"],
  ["Oval", "M100 38C152 38 190 64 190 100S152 162 100 162S10 136 10 100S48 38 100 38Z"],
  ["Diamond", "M100 8L176 100L100 192L24 100Z"],
  ["Pentagon", "M100 12L190 78L156 184H44L10 78Z"],
  ["Hexagon", "M54 22H146L192 100L146 178H54L8 100Z"]
].map(([name, path]) => ({ name, path }));
