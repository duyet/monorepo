import { Link } from "@tanstack/react-router";
import { tw } from "../lib/tw";

export function HeroStory() {
  return (
    <div className={tw.story}>
      <p className="m-0">
        I&apos;m Duyet. At{" "}
        <Link to="/cartrack" className={tw.ulink}>
          Cartrack
        </Link>{" "}
        I stabilize everything on multi-terabyte ClickHouse clusters. On that
        foundation I build the AI agents, including a Dashboard AI, with the
        latest models.
      </p>
      <p className="m-0">
        Later I shipped more of the work fully through coding agents. Most of
        the time now goes to keeping them autonomous, self-improving, and
        monitored.
      </p>
      <p className="m-0">
        On the side I try a lot of ideas. Some run well. Some die quickly. I
        keep building anyway, and I still ship updates almost every day. My{" "}
        <a
          href="https://github.com/duyet"
          className={tw.ulink}
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>{" "}
        is mostly a 24/7 shipping status, so follow me on{" "}
        <a
          href="https://x.com/_duyet"
          className={tw.ulink}
          target="_blank"
          rel="noreferrer"
        >
          X
        </a>{" "}
        and{" "}
        <a
          href="https://linkedin.com/in/duyet"
          className={tw.ulink}
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn
        </a>
        .
      </p>
    </div>
  );
}
