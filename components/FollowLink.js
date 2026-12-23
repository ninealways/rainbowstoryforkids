"use client";

import { count } from "../lib/count";

export default function FollowLink({ id, children, ...link }) {
  return <a {...link} target="_blank" rel="noreferrer" onClick={() => count("tap", id)}>{children}</a>;
}
