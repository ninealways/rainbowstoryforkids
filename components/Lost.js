"use client";

import { hostFor } from "../lib/cast";
import { Character } from "./Art";

export default function Lost() {
  return <div className="finish-cast"><Character character={hostFor(0)} mood="wave" /><Character character={hostFor(1)} mood="wave" seed={0.8} /></div>;
}
