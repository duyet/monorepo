import { addUtmParams } from "../../../app/lib/utm";
import { tw } from "../../lib/tw";

interface TechStackGroup {
  g: string;
  icon: string;
  items: string[];
}

function VibeCodingBento({ techStack }: { techStack: TechStackGroup[] }) {
  return (
    <div>
      <header className="mb-[0.85rem] flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
        <h2 className={tw.secTitle}>AI agent workflows</h2>
        <a
          className={tw.link}
          href={addUtmParams(
            "https://blog.duyet.net/2026/01/coding-agent/",
            "about_page",
            "agentic_engineering"
          )}
          target="_blank"
          rel="noreferrer"
        >
          Read the post
        </a>
      </header>
      <p className="m-0 text-[0.9375rem] leading-[1.6] text-[var(--rd-text-2)]">
        Workflows that sit on the warehouse: routing, evaluation, and a loop
        that keeps running. I still steer the architecture and review the
        result.
      </p>
      <div className="mt-5 grid gap-1.5">
        {techStack.map((group) => (
          <div
            key={group.g}
            className="grid gap-x-4 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
          >
            <p className="m-0 text-[0.8125rem] leading-[1.7] text-[var(--rd-text-3)]">
              {group.g}
            </p>
            <p className="m-0 text-[0.8125rem] leading-[1.7] text-[var(--rd-text)]">
              {group.items.join("  ·  ")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export { VibeCodingBento };
