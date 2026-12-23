import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "stats";
const DAYS = 30;
export const SHORTEST = 12;

// The password lives only in the hosting settings, as STATS_PASSWORD.
export function password() {
  const value = process.env.STATS_PASSWORD ?? "";
  if (value && value.length < SHORTEST) console.warn(`STATS_PASSWORD needs at least ${SHORTEST} characters, so the stats page is off.`);
  return value.length >= SHORTEST ? value : null;
}

const digest = (text) => createHash("sha256").update(text).digest();
const same = (a, b) => timingSafeEqual(digest(a), digest(b));
const sign = (until) => createHmac("sha256", password()).update(`stats until ${until}`).digest("hex");

export const isPassword = (guess) => same(guess, password());

// Changing the password signs every browser out.
export function isSignedIn(request) {
  const value = request.headers.get("cookie")?.match(/(?:^|; )stats=(\d+)\.([0-9a-f]{64})(?:;|$)/);
  return !!value && Number(value[1]) > Date.now() && same(value[2], sign(value[1]));
}

export function cookie(signedIn) {
  const until = Date.now() + DAYS * 86400000;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${signedIn ? `${until}.${sign(until)}` : ""}; Path=/stats; HttpOnly; SameSite=Strict; Max-Age=${signedIn ? DAYS * 86400 : 0}${secure}`;
}
