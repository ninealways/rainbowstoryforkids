import { CHANNEL_LINK, INSTAGRAM_LINK, SUBSCRIBE_LINK } from "../lib/links";
import Icon from "./Icon";

// Stays on screen on every page.
export default function FollowBar() {
  return (
    <nav className="follow" aria-label="Follow Rainbow Story For Kids">
      <a className="subscribe" href={SUBSCRIBE_LINK} target="_blank" rel="noreferrer">Subscribe</a>
      <a href={CHANNEL_LINK} target="_blank" rel="noreferrer"><Icon name="youtube" />Channel</a>
      <a href={INSTAGRAM_LINK} target="_blank" rel="noreferrer"><Icon name="instagram" />Instagram</a>
    </nav>
  );
}
