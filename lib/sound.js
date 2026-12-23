// Speech, recorded clips and little sound effects. One mute switch covers them all.
let muted = false;
let clip = null;
let turn = 0;
let audio = null;

export function setMuted(value) {
  muted = value;
  if (value) hush();
}

export function hush() {
  turn += 1;
  if (typeof window === "undefined") return;
  window.speechSynthesis?.cancel();
  clip?.pause();
  clip = null;
}

function pickVoice(lang) {
  const voices = window.speechSynthesis.getVoices();
  const base = lang.slice(0, 2);
  return voices.find((v) => v.lang.replace("_", "-") === lang && v.localService)
    || voices.find((v) => v.lang.replace("_", "-") === lang)
    || voices.find((v) => v.lang.startsWith(base));
}

const speak = (text, lang) => new Promise((done) => {
  if (!window.speechSynthesis) return done();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = lang;
  line.voice = pickVoice(lang) || null;
  line.rate = 0.85;
  line.pitch = 1.15;
  line.onend = line.onerror = done;
  window.speechSynthesis.speak(line);
});

const play = (src) => new Promise((done) => {
  clip = new Audio(src);
  clip.onended = clip.onerror = done;
  clip.play().catch(done);
});

// say("B", "for ball")  say({ text: "एक", lang: "hi-IN" })  say({ clip: "/voice/hindi/aam.m4a" })
export async function say(...lines) {
  hush();
  if (muted) return;
  const mine = turn;
  for (const line of lines) {
    if (mine !== turn) return;
    if (line.clip) await play(line.clip);
    else await speak(line.text ?? line, line.lang ?? "en-IN");
  }
}

function tone(from, to, start, length, type = "sine", volume = 0.16) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const at = audio.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length);
}

const EFFECTS = {
  tap: () => tone(520, 700, 0, 0.09),
  pop: () => { tone(900, 160, 0, 0.12, "triangle", 0.25); tone(1300, 1600, 0.06, 0.08); },
  boing: () => tone(260, 140, 0, 0.22, "triangle"),
  open: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f * 1.01, i * 0.07, 0.2)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, i * 0.12, 0.28, "triangle"))
};

export function sfx(name) {
  if (muted || typeof window === "undefined") return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    EFFECTS[name]?.();
  } catch {
    // Sound is a bonus. Never break the game over it.
  }
}
