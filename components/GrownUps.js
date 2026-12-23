import { CHANNEL_LINK, INSTAGRAM_LINK, LIVE_LINK, SUBSCRIBE_LINK } from "../lib/links";

const LINKS = [
  [SUBSCRIBE_LINK, "Subscribe on YouTube"],
  [CHANNEL_LINK, "Visit the channel"],
  [LIVE_LINK, "Live lessons and past live sessions"],
  [INSTAGRAM_LINK, "Follow on Instagram"]
];

export default function GrownUps() {
  return (
    <main className="page reading">
      <h1 className="page-title">For grown-ups</h1>
      <p>Children can trace letters, count, colour, play games and watch videos from the Rainbow Story For Kids channel. Videos play inside this site, and when one ends they see more from the channel.</p>
      <p>Stars and stickers are saved only in this browser. There is no sign-in, and the site does not ask for a name or any other details. Videos come from YouTube, whose own privacy terms apply while one is playing.</p>
      <ul className="links">
        {LINKS.map(([href, name]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>)}
      </ul>
    </main>
  );
}
