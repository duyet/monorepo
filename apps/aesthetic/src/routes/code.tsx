import { createFileRoute, Link } from "@tanstack/react-router";
import { useDeferredValue, useState } from "react";
import { CodeArt } from "../components/CodeArt";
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

export const Route = createFileRoute("/code")({
  head: () => ({
    meta: [
      { title: `Code art | ${SITE_TITLE}` },
      {
        name: "description",
        content:
          "Generative art drawn live from a seed: cells, dials, grain, collage, curves, growth, fields, tilings and chaos.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const [seed, setSeed] = useState(7);
  const [grain, setGrain] = useState(60);
  // Rebuilding nine canvases on every slider tick would stutter; defer it.
  const deferredGrain = useDeferredValue(grain);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-display text-4xl leading-[1.05] sm:text-5xl">
        Art drawn with code
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Every picture is drawn live from a seed. Shuffle gives a new one, and
        the same seed draws the same picture.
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
          onClick={() => setSeed((value) => value + 1 + Math.floor(Math.random() * 997))}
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
        {FAMILIES.map(([pattern, label], index) => (
          <CodeArt
            key={pattern}
            pattern={pattern}
            seed={seed + index * 17}
            grain={deferredGrain / 100}
            label={label}
          />
        ))}
      </div>
    </div>
  );
}
