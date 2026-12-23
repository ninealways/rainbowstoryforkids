// Sorts a video into topics from its title, so a new upload lands in the right place by itself.
const RULES = [
  ["numbers", /\b(numbers?|count(ing)?|123|roman|maths?|multiplication|tables?)\b|गिनती|संख्या/i],
  ["hindi", /[\u0900-\u097f]|\bhindi\b|\bswar\b|\bsulekh\b/i],
  ["letters", /\b(abcd?|alphabets?|letters?|phonics|spelling|a to z)\b/i],
  ["shapes", /\b(shapes?|circle|square|triangle|rectangle|oval|diamond|cube|cuboid|sphere|cylinder|cone|pyramid|pentagon|trapezium|heart)\b/i],
  ["shapes", /\b(colou?rs|colou?r (quiz|&)|guess the colou?r|rainbow)\b/i],
  ["colouring", /\b(colou?ring|colou?r\b.*\b(like a pro|to z|to t|to m)|draw(ing)?|sketch|paint(ing)?|mandala)\b/i],
  ["quiz", /\b(quiz|challenge|guess|match(ing)?|puzzle|game|odd one)\b/i],
  ["songs", /songs?\b|rhymes?|\bpoem|\bsing\b|twinkle|jingle/i]
];

// "Learn Letter B for Kids", "G for Grapes", "K is for Kite", "Color D Like a Pro"
const LETTER = /\bletter ([a-z])\b|^([a-z]) (?:is )?for\b(?! what)|\bcolou?r ([a-z]) like\b/i;

export const isLive = (title) => /\b(live|livestream|streaming)\b/i.test(title);

export function describe(fullTitle) {
  const letter = fullTitle.match(LETTER)?.slice(1).find(Boolean)?.toUpperCase() || "";
  const topics = new Set(RULES.filter(([, pattern]) => pattern.test(fullTitle)).map(([topic]) => topic));
  if (letter) topics.add("letters");
  // "Numbers 1 to 150 with Spelling" is about numbers, not the alphabet.
  if (topics.has("numbers") && !letter && !/\b(abcd?|alphabets?|letters?|a to z)\b/i.test(fullTitle)) topics.delete("letters");
  return { title: fullTitle.replace(/#\S*/g, "").split(" | ")[0].trim(), letter, topics: [...topics] };
}
