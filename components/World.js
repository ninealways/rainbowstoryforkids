"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CAST } from "../lib/cast";
import { count as tally, countVisit } from "../lib/count";
import { hush, say, setMuted, sfx } from "../lib/sound";
import { Character, DRAWINGS, Drawing } from "./Art";
import FollowBar from "./FollowBar";
import Icon from "./Icon";
import Player from "./Player";

const WorldContext = createContext(null);
export const useWorld = () => useContext(WorldContext);

export const STARS_PER_STICKER = 2;
export const STICKERS = Object.keys(DRAWINGS);

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing: play on without saving. */ }
}

export default function World({ catalogue: first, children }) {
  const [catalogue, setCatalogue] = useState(first);
  const [stars, setStars] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [reward, setReward] = useState(null);
  const [playing, setPlaying] = useState(null);
  const count = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    count.current = Number(read("rainbow-stars", 0)) || 0;
    setStars(count.current);
    const wasQuiet = read("rainbow-quiet", false) === true;
    setQuiet(wasQuiet);
    setMuted(wasQuiet);
    // The page may have been built a while ago, so ask for anything newer.
    fetch("/api/catalogue").then((r) => (r.ok ? r.json() : null)).then((fresh) => fresh?.videos?.length && setCatalogue(fresh)).catch(() => {});
  }, []);

  useEffect(() => { countVisit(); tally("page", pathname); }, [pathname]);
  useEffect(() => { setReward(null); setPlaying(null); return hush; }, [pathname]);

  const award = useCallback(() => {
    count.current += 1;
    write("rainbow-stars", count.current);
    setStars(count.current);
    const number = count.current / STARS_PER_STICKER;
    const sticker = Number.isInteger(number) ? STICKERS[number - 1] : null;
    const cheer = CAST[count.current % CAST.length];
    setReward({ key: count.current, sticker, cheer });
    sfx("win");
    say(sticker ? `Well done! You won a ${DRAWINGS[sticker]} sticker!` : "Well done! You got a star!");
  }, []);

  useEffect(() => {
    if (!reward) return undefined;
    const timer = setTimeout(() => setReward(null), 3000);
    return () => clearTimeout(timer);
  }, [reward]);

  const watch = useCallback((item, list = []) => { hush(); setPlaying({ item, list }); }, []);
  const world = useMemo(() => ({ ...catalogue, stars, award, watch }), [catalogue, stars, award, watch]);

  function toggleSound() {
    write("rainbow-quiet", !quiet);
    setMuted(!quiet);
    setQuiet(!quiet);
  }

  return (
    <WorldContext.Provider value={world}>
      <header className="topbar">
        <Link href="/" className="logo"><img src="/rainbow-story-flat-logo.png" alt="Rainbow Story For Kids, home" width="241" height="70" /></Link>
        <div className="topbar-tools">
          <Link href="/stickers" className="pill stars" aria-label={`${stars} stars. Open the sticker book`}><Icon name="star" />{stars}</Link>
          <button className="pill" onClick={toggleSound} aria-pressed={quiet} aria-label={quiet ? "Turn sound on" : "Turn sound off"}><Icon name={quiet ? "mute" : "sound"} /></button>
        </div>
      </header>
      {children}
      <footer className="footer">
        <Link href="/videos">All videos</Link>
        <Link href="/grown-ups">For grown-ups</Link>
      </footer>
      <FollowBar />
      {reward && (
        <div className="reward" role="status" key={reward.key}>
          <Confetti />
          <div className="reward-card">
            {reward.sticker ? <Drawing name={reward.sticker} joy /> : <Character character={reward.cheer} mood="cheer" />}
            <strong>{reward.sticker ? "New sticker!" : "You got a star!"}</strong>
          </div>
        </div>
      )}
      {playing && <Player {...playing} onChange={(item) => setPlaying({ ...playing, item })} onClose={() => setPlaying(null)} />}
    </WorldContext.Provider>
  );
}

function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => <i key={i} style={{ "--x": `${(i * 53) % 100}vw`, "--d": `${(i % 9) * 0.09}s`, "--h": (i * 47) % 360, "--r": `${(i * 97) % 720}deg` }} />)}
    </div>
  );
}
