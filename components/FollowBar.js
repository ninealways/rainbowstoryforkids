import { CHANNEL_LINK, INSTAGRAM_LINK, SUBSCRIBE_LINK } from "../lib/links";
import FollowLink from "./FollowLink";
import Icon from "./Icon";

// Stays on screen on every page.
export default function FollowBar() {
  return (
    <nav className="follow" aria-label="Follow Rainbow Story For Kids">
      <FollowLink id="subscribe" className="subscribe" href={SUBSCRIBE_LINK}>Subscribe</FollowLink>
      <FollowLink id="channel" href={CHANNEL_LINK}><Icon name="youtube" />Channel</FollowLink>
      <FollowLink id="instagram" href={INSTAGRAM_LINK}><Icon name="instagram" />Instagram</FollowLink>
    </nav>
  );
}
