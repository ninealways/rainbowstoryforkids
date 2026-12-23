import { CHANNEL_LINK, INSTAGRAM_LINK, LIVE_LINK, SUBSCRIBE_LINK } from "../lib/links";
import FollowLink from "./FollowLink";

const LINKS = [
  ["subscribe", SUBSCRIBE_LINK, "Subscribe on YouTube"],
  ["channel", CHANNEL_LINK, "Visit the channel"],
  ["live", LIVE_LINK, "Live lessons and past live sessions"],
  ["instagram", INSTAGRAM_LINK, "Follow on Instagram"]
];

export default function GrownUps() {
  return (
    <main className="page reading">
      <h1 className="page-title">For grown-ups</h1>
      <p>Children can trace letters, count, colour, play games and watch videos from the Rainbow Story For Kids channel. Videos play inside this site, and when one ends they see more from the channel.</p>
      <p>Stars and stickers are saved only in this browser. There is no sign-in, and the site does not ask for a name or any other details. Videos come from YouTube, whose own privacy terms apply while one is playing.</p>
      <p>We count visits, and which videos, lessons, games and links get used, so we know what to make next. We keep totals only, along with the country, the kind of device and the kind of site people came from. No names, IP addresses or visitor IDs are saved in these totals. This browser remembers the date of its last visit so that each day is counted once.</p>
      <ul className="links">
        {LINKS.map(([id, href, name]) => <li key={id}><FollowLink id={id} href={href}>{name}</FollowLink></li>)}
      </ul>
    </main>
  );
}
