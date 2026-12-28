import { tw } from "../lib/tw";

export function HeroStory() {
  return (
    <div className={tw.story}>
      <p className="m-0">
        <a
          href="https://blog.duyet.net/2026/09/i-dont-read-code-anymore/"
          className={tw.ulink}
        >
          I no longer read code
        </a>
        . I still ship almost every day.
      </p>
    </div>
  );
}
