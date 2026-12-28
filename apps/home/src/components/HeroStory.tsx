import { Link } from "@tanstack/react-router";
import { tw } from "../lib/tw";

export function HeroStory() {
  return (
    <div className={tw.story}>
      <p className="m-0">
        Those years are how I tell an agent to build something that works, then
        leave it running.{" "}
        <a
          href="https://blog.duyet.net/2026/09/i-dont-read-code-anymore/"
          className={tw.ulink}
        >
          I no longer read code
        </a>
        . I still ship, mostly through{" "}
        <Link to="/about-duyetbot" className={tw.ulink}>
          duyetbot
        </Link>
        .
      </p>
    </div>
  );
}
