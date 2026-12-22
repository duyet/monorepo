import { WordArt } from "@duyet/components/art/ArtCanvas";
import { tw } from "@duyet/components/editorial/tw";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Lightbox } from "../components/Lightbox";
import { PatternCard } from "../components/PatternCard";
import patternsData from "../data/patterns.json";
import type { Pattern, PatternsFile } from "../lib/patterns";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/site";

const data = patternsData as PatternsFile;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${SITE_TITLE} | duyet.net` },
      { name: "description", content: SITE_DESCRIPTION },
    ],
  }),
  component: Page,
});

function Page() {
  const patterns = data.patterns;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const open = useCallback(
    (pattern: Pattern) => {
      const index = patterns.findIndex((p) => p.id === pattern.id);
      if (index >= 0) setOpenIndex(index);
    },
    [patterns]
  );
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) => {
        if (current === null || patterns.length === 0) return current;
        return (current + delta + patterns.length) % patterns.length;
      });
    },
    [patterns.length]
  );
  const close = useCallback(() => setOpenIndex(null), []);
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);

  return (
    <>
      <header className="mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-[clamp(2.5rem,6vw,4.5rem)] pb-6">
        <WordArt word="aesthetic" className="mb-5" />
        <h1 className={tw.pageTitle}>Backgrounds & designs</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {patterns.length} collected, scored and credited.
        </p>
      </header>

      <section className="mx-auto w-full max-w-[1800px] flex-1 px-1 py-3">
        {patterns.length === 0 ? (
          <p className="px-3 text-sm text-muted-foreground">
            Nothing collected yet.
          </p>
        ) : (
          <div className="columns-2 gap-1 sm:columns-3 md:columns-4 lg:columns-5 2xl:columns-6">
            {patterns.map((pattern, index) => (
              <PatternCard
                key={pattern.id}
                pattern={pattern}
                onOpen={open}
                priority={index < 6}
              />
            ))}
          </div>
        )}
      </section>

      <footer className="mx-auto flex w-full max-w-[var(--rd-maxw)] items-center justify-between gap-4 px-[var(--rd-pad)] pb-10">
        <Link
          to="/code"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Code art →
        </Link>
        <Link
          to="/contribute"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Add a pattern →
        </Link>
      </footer>

      <Lightbox
        pattern={openIndex === null ? null : (patterns[openIndex] ?? null)}
        index={openIndex ?? 0}
        total={patterns.length}
        onClose={close}
        onPrev={prev}
        onNext={next}
      />
    </>
  );
}
