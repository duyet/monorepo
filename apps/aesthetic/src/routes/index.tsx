import { WordArt } from "@duyet/components/art/ArtCanvas";
import { tw } from "@duyet/components/editorial/tw";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { CodeArt } from "../components/CodeArt";
import { Lightbox } from "../components/Lightbox";
import { PatternCard } from "../components/PatternCard";
import patternsData from "../data/patterns.json";
import type { Pattern, PatternsFile } from "../lib/patterns";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/site";

const data = patternsData as PatternsFile;

const CODE_FAMILIES = [
  ["cells", "Cell"],
  ["dial", "Dial"],
  ["grain", "Grain"],
  ["collage", "Collage"],
  ["curve", "Curve"],
  ["growth", "Growth"],
  ["field", "Field"],
  ["tiling", "Tiling"],
  ["chaos", "Chaos"],
  ["press", "Press"],
  ["vista", "Vista"],
  ["horizon", "Horizon"],
] as const;

const CODE_ASPECTS = [
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[3/4]",
  "aspect-[4/3]",
  "aspect-[5/6]",
];

/** One code drawing every few images, so the grid stays mostly photographs. */
const CODE_EVERY = 7;

/** Deterministic PRNG: the same shuffle value lays out the same mix. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Entry =
  | { kind: "image"; pattern: Pattern; index: number }
  | {
      kind: "code";
      key: string;
      pattern: string;
      label: string;
      seed: number;
      aspect: string;
    };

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
  const [shuffle, setShuffle] = useState(0);
  const [grain, setGrain] = useState(60);
  // Rebuilding every canvas on each slider tick would stutter; defer it.
  const deferredGrain = useDeferredValue(grain);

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

  const entries = useMemo<Entry[]>(() => {
    const random = mulberry32(shuffle + 1);
    const mixed: Entry[] = [];
    patterns.forEach((pattern, index) => {
      mixed.push({ kind: "image", pattern, index });
      if ((index + 1) % CODE_EVERY !== 0) return;
      const [codePattern, label] =
        CODE_FAMILIES[Math.floor(random() * CODE_FAMILIES.length)];
      mixed.push({
        kind: "code",
        key: `code-${index}`,
        pattern: codePattern,
        label,
        seed: Math.floor(random() * 99999),
        aspect: CODE_ASPECTS[Math.floor(random() * CODE_ASPECTS.length)],
      });
    });
    return mixed;
  }, [patterns, shuffle]);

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
          <>
            <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 bg-background px-2 py-1 text-xs text-muted-foreground">
              <label className="flex items-center gap-2">
                Grain
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={grain}
                  onChange={(event) => setGrain(Number(event.target.value))}
                  className="w-28 accent-[var(--accent)]"
                />
                <span className="w-7 tabular-nums">{grain}%</span>
              </label>
              <button
                type="button"
                onClick={() => setShuffle((value) => value + 1)}
                className="rounded-md px-2 py-1 transition hover:bg-muted hover:text-foreground"
              >
                Shuffle code art
              </button>
            </div>

            <div className="columns-2 gap-1 sm:columns-3 md:columns-4 lg:columns-5 2xl:columns-6">
              {entries.map((entry) =>
                entry.kind === "image" ? (
                  <PatternCard
                    key={entry.pattern.id}
                    pattern={entry.pattern}
                    onOpen={open}
                    priority={entry.index < 6}
                  />
                ) : (
                  <CodeArt
                    key={entry.key}
                    pattern={entry.pattern}
                    seed={entry.seed}
                    grain={deferredGrain / 100}
                    label={entry.label}
                    aspect={entry.aspect}
                  />
                )
              )}
            </div>
          </>
        )}
      </section>

      <footer className="mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pb-10">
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
