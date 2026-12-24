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
        Almost anything is buildable now. Agents do a lot of the making. I still
        decide what is worth shipping, and I still keep the clusters steady.
      </p>
      <p className="m-0">
        On the side I try a lot of ideas. Some run well. Some die quickly. I
        keep shipping anyway.
      </p>
    </div>
  );
}
