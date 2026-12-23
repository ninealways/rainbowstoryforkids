export function fromThisSite(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  try { return new URL(request.headers.get("origin")).host === request.headers.get("host"); } catch { return false; }
}
