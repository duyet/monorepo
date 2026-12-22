import { PageHero } from "@duyet/components/editorial/PageHero";
import { tw } from "@/lib/tw";
import { createFileRoute } from "@tanstack/react-router";
import { buildListHead } from "@/lib/head";

export const Route = createFileRoute("/ai")({
  head: () =>
    buildListHead({
      title: "AI",
      description: "How I use AI.",
      path: "/ai",
    }),
  component: AI,
});

function AI() {
  return (
    <div>
      <PageHero
        eyebrow="Editorial note"
        title="On AI"
      />

      <div className={`${tw.wrap} pt-8 pb-20`}>
      <div className="max-w-2xl space-y-5 text-[1.0625rem] leading-[1.65] text-[var(--rd-text-2)]">
        <p>
          None of the contents in my blog was written by an AI tool. I used to
          rely on AI for{" "}
          <del className="decoration-[color:var(--rd-text-3)]">
            English sentence corrections
          </del>
          ; now I use an AI agent for English corrections and do the review
          myself.
        </p>
        <p>
          I use different LLM tools for coding, mostly Claude Code + NeoVim.
        </p>
        <p className="text-[color:var(--rd-text)]">
          Latest: Claude Code, opencode, ZAI, Grok.
        </p>
      </div>
      </div>
    </div>
  );
}
