import { randomBytes } from "node:crypto";
import { fromThisSite } from "../../lib/same-site";
import { cookie, isPassword, isSignedIn, password } from "../../lib/stats-lock";
import { signInPage, statsPage } from "../../lib/stats-page";
import { mayTry, noteWrong } from "../../lib/stats-store";

export const dynamic = "force-dynamic";

// Plain HTML from the server: no link and no code in the public site points here.
function page(draw, status = 200) {
  const nonce = randomBytes(16).toString("base64");
  return new Response(draw(nonce), {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      "Content-Security-Policy": `default-src 'none'; img-src 'self' https://i.ytimg.com data:; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`
    }
  });
}

const missing = () => new Response("Not found", { status: 404 });
const back = (signedIn) => new Response(null, { status: 303, headers: { Location: "/stats", "Set-Cookie": cookie(signedIn), "Cache-Control": "no-store" } });

export async function GET(request) {
  if (!password()) return missing();
  if (!isSignedIn(request)) return page((nonce) => signInPage(nonce));
  const days = Number(new URL(request.url).searchParams.get("days"));
  const html = await statsPage([7, 30, 90].includes(days) ? days : 30);
  return page(html);
}

export async function POST(request) {
  if (!password()) return missing();
  if (!fromThisSite(request)) return new Response(null, { status: 403 });
  const form = await request.formData();
  if (form.has("leave")) return back(false);
  try {
    if (!(await mayTry())) return page((nonce) => signInPage(nonce, "Too many tries. Wait 15 minutes and try again."), 429);
    if (isPassword(String(form.get("password") ?? ""))) return back(true);
    await noteWrong();
  } catch (error) {
    console.warn("Stats sign-in:", error.message);
    return page((nonce) => signInPage(nonce, "The stats storage did not answer. Try again in a minute."), 503);
  }
  return page((nonce) => signInPage(nonce, "That password is not right."), 401);
}
