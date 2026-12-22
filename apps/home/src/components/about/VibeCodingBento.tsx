import { addUtmParams } from "../../../app/lib/utm";
import { tw } from "../../lib/tw";

interface TechStackGroup {
  g: string;
  icon: string;
  items: string[];
}

function VibeCodingBento({ techStack }: { techStack: TechStackGroup[] }) {
  const agents = techStack.find((g) => g.g === "Coding agents");
  const kit = techStack.filter((g) => g.g !== "Coding agents");

  return (
    <div>
      <header className="mb-[0.85rem] flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
        <h2 className={tw.secTitle}>Agentic Engineering</h2>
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
        Most of what ships here is written with coding agents. I describe
        intent, review diffs, and keep the architecture honest; they do the
        typing, the searching, and a lot of the grunt work.
      </p>
      {agents ? (
        <ul className="mt-3 mb-0 flex list-none flex-wrap items-baseline gap-y-[0.35rem] p-0">
          {agents.items.map((name, i) => (
            <li
              key={name}
              className="text-[0.9375rem] font-medium text-[var(--rd-text)]"
            >
              {i > 0 ? (
                <span className="mx-[0.7rem] font-sans text-[0.9rem] text-[var(--rd-text-4)]">
                  ·
                </span>
              ) : null}
              {name}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-5 grid gap-1.5">
        {kit.map((group) => (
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
