import { createFileRoute, Link } from "@tanstack/react-router";
import { useDeferredValue, useMemo, useState } from "react";
import { CodeArt } from "../components/CodeArt";
import patternsData from "../data/patterns.json";
import type { PatternsFile } from "../lib/patterns";
import { SITE_TITLE } from "../lib/site";

const FAMILIES = [
  ["cells", "Cell"],
  ["dial", "Dial"],
  ["grain", "Grain"],
  ["collage", "Collage"],
  ["curve", "Curve"],
  ["growth", "Growth"],
  ["field", "Field"],
  ["tiling", "Tiling"],
  ["chaos", "Chaos"],
] as const;

/** Four drawings per family, each seeded by a different collected image. */
const PER_FAMILY = 4;
const patterns = (patternsData as PatternsFile).patterns;

/** FNV-1a: a stable seed per image id, so the same image always draws the same art. */
function seedFrom(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100000;
}

export const Route = createFileRoute("/code")({
  head: () => ({
    meta: [
      { title: `Code art | ${SITE_TITLE}` },
      {
        name: "description",
        content:
          "Generative art drawn live from seeds taken from the collection: cells, dials, grain, collage, curves, growth, fields, tilings and chaos.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const [shuffle, setShuffle] = useState(0);
  const [grain, setGrain] = useState(60);
  // Rebuilding every canvas on each slider tick would stutter; defer it.
  const deferredGrain = useDeferredValue(grain);

  const cards = useMemo(
    () =>
      FAMILIES.flatMap(([pattern, label], family) =>
        Array.from({ length: PER_FAMILY }, (_, slot) => {
          const source =
            patterns.length > 0
              ? patterns[(family * 31 + slot * 53) % patterns.length]
              : null;
          return {
            key: `${pattern}-${slot}`,
            pattern,
            label,
            seed:
              (source ? seedFrom(source.id) : family * 100 + slot) + shuffle,
          };
        })
      ),
    [shuffle]
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-display text-4xl leading-[1.05] sm:text-5xl">
        Art drawn with code
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Every picture is drawn live from a seed taken from the collection.
        Shuffle gives a new one, and the same seed draws the same picture.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <label className="flex items-center gap-3 text-xs text-muted-foreground">
          Grain
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={grain}
            onChange={(event) => setGrain(Number(event.target.value))}
            className="w-36 accent-[var(--accent)]"
          />
          <span className="w-8 tabular-nums">{grain}%</span>
        </label>
        <button
          type="button"
          onClick={() =>
            setShuffle((value) => value + 1 + Math.floor(Math.random() * 997))
          }
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Shuffle
        </button>
        <Link
          to="/"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          ← Gallery
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {cards.map((card) => (
          <CodeArt
            key={card.key}
            pattern={card.pattern}
            seed={card.seed}
            grain={deferredGrain / 100}
            label={card.label}
          />
        ))}
      </div>
    </div>
  );
}
