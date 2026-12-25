/**
 * Pure layer recipes for stacked code art. Each layer gets a palette object
 * shaped for its own family (see scripts/build-twins.mjs). No DOM.
 */

export const FAMILIES = {
  cells: ["tissue", "leaf", "stem", "fibre", "culture"],
  dial: ["compass", "astrolabe", "gauge", "orrery", "sundial", "tide"],
  grain: ["wave", "eclipse", "dunes", "curtain", "strata", "bloom"],
  collage: ["bench", "loom", "weather", "garden", "facade"],
  curve: ["guilloche", "harmonograph", "lissajous", "epicycle"],
  growth: ["seedhead", "coral", "herbarium", "ammonite"],
  field: ["chladni", "ripples", "magnet", "wind"],
  tiling: ["truchet", "penrose", "starwork", "hyperbolic"],
  chaos: ["lorenz", "silk", "cascade"],
  press: ["dither", "hatch", "stipple"],
  vista: ["hills", "coast"],
  horizon: ["moon", "float", "dune", "tide"],
  atelier: ["collage", "astrolabe", "dots", "grid"],
  blue: ["pool", "night", "fold", "arc", "dune", "ribbon", "halo"],
} as const;

export type Family = keyof typeof FAMILIES;

export const FAMILY_ORDER = Object.keys(FAMILIES) as Family[];

/** Stacks skip dial and the matched blue scenes. */
export const COMBINE_FAMILIES: readonly Family[] = FAMILY_ORDER.filter(
  (family) => family !== "dial" && family !== "blue"
);

/** A single drawing when a photo has no twin. Not a wash or an instrument. */
export const STRUCTURAL_FAMILIES: readonly Family[] = FAMILY_ORDER.filter(
  (family) =>
    family !== "dial" &&
    family !== "grain" &&
    family !== "horizon" &&
    family !== "blue"
);

export const ANTHROPIC_FAMILIES: readonly Family[] = [
  "collage",
  "curve",
  "tiling",
  "press",
  "grain",
  "field",
  "atelier",
];

export const FAMILY_LABEL: Record<Family, string> = {
  cells: "Cell",
  dial: "Dial",
  grain: "Grain",
  collage: "Collage",
  curve: "Curve",
  growth: "Growth",
  field: "Field",
  tiling: "Tiling",
  chaos: "Chaos",
  press: "Press",
  vista: "Vista",
  horizon: "Horizon",
  atelier: "Atelier",
  blue: "Blue",
};

export type Blend = "normal" | "multiply" | "overlay";

export interface ArtLayer {
  family: Family;
  variant: string;
  palette: Record<string, unknown>;
  seed: number;
  blend: Blend;
  opacity: number;
}

export interface TwinRef {
  pattern: string;
  variant: string;
  seed: number;
}

export interface RollArt {
  layers: ArtLayer[];
  animate: boolean;
  label: string;
}

export function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isFamily(value: string): value is Family {
  return Object.hasOwn(FAMILIES, value);
}

function lum(value: string): number {
  const r = Number.parseInt(value.slice(1, 3), 16);
  const g = Number.parseInt(value.slice(3, 5), 16);
  const b = Number.parseInt(value.slice(5, 7), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function mixHex(a: string, b: string, t: number): string {
  const channel = (index: number) => {
    const from = Number.parseInt(a.slice(index, index + 2), 16);
    const to = Number.parseInt(b.slice(index, index + 2), 16);
    return Math.round(Math.min(255, Math.max(0, from + (to - from) * t)));
  };
  return `#${[1, 3, 5]
    .map((index) => channel(index).toString(16).padStart(2, "0"))
    .join("")}`;
}

function lighten(value: string, t: number): string {
  return mixHex(value, "#ffffff", Math.min(1, t));
}

function darken(value: string, t: number): string {
  return mixHex(value, "#000000", Math.min(1, t));
}

/**
 * Five image colors, dark to light, placed in the fields that family reads.
 * Paper and ink are pushed apart so a drawing stays legible. Do not reuse the
 * returned object for a different family.
 */
export function paletteFor(
  family: Family,
  colors: readonly string[]
): Record<string, unknown> {
  const sorted = [...colors].sort((a, b) => lum(a) - lum(b));
  while (sorted.length < 5) sorted.unshift(sorted[0] ?? "#222222");
  const d0 = sorted[0] ?? "#222222";
  const m0 = sorted[1] ?? d0;
  const m1 = sorted[2] ?? m0;
  const m2 = sorted[3] ?? m1;
  const l0 = sorted[4] ?? m2;
  const ink = darken(d0, Math.max(0, lum(d0) - 0.24));
  const paper = lighten(l0, Math.max(0, 0.85 - lum(l0)));
  const accent = m1;
  const flat = [m0, m1, m2, l0];
  switch (family) {
    case "cells":
      return {
        tissue: [ink, d0, m0, m2, paper],
        wall: m2,
        stain: ink,
        spot: accent,
      };
    case "dial":
      return { left: paper, right: m2, ink, face: paper, accent };
    case "grain":
      return { back: paper, colors: [m0, m1, m2] };
    case "collage":
      return {
        flat: [m0, m1, m2, l0, d0],
        dark: ink,
        graph: paper,
        stone: m2,
        shell: paper,
        ink,
        accent,
      };
    case "atelier":
      return { paper, ink, accent, soft: m2, flat: [m0, m1, m2, l0, d0] };
    default:
      return { paper, ink, accent, soft: m2, sea: m1, flat };
  }
}

function variantAt(family: Family, n: number): string {
  const variants = FAMILIES[family];
  return variants[Math.abs(n) % variants.length] ?? variants[0];
}

function drawSeed(n: number): number {
  return Math.abs(n) % 100000;
}

export function stackLabel(layers: readonly { family: Family }[]): string {
  return layers.map((layer) => FAMILY_LABEL[layer.family]).join(" + ");
}

/** What one drawing is. The tag is the short name; `about` is the thing itself. */
const VARIANT_ABOUT: Record<string, { tag: string; about: string }> = {
  "cells/tissue": {
    tag: "tissue",
    about: "drifting cells under a ragged stain",
  },
  "cells/leaf": {
    tag: "leaf",
    about: "leaf-skin cells with pores that open and close",
  },
  "cells/stem": {
    tag: "stem",
    about: "a cut stem, a ring of cells for each year",
  },
  "cells/fibre": { tag: "fibre", about: "long banded fibres bending together" },
  "cells/culture": {
    tag: "culture",
    about: "loose cells in a dish, some of them dividing",
  },
  "dial/compass": { tag: "compass", about: "an engraved compass" },
  "dial/astrolabe": {
    tag: "astrolabe",
    about: "an astrolabe set for one latitude",
  },
  "dial/gauge": { tag: "gauge", about: "a gauge whose needle wanders" },
  "dial/orrery": {
    tag: "orrery",
    about: "planets turning at their own speeds",
  },
  "dial/sundial": {
    tag: "sundial",
    about: "a sundial and the shadow crossing it",
  },
  "dial/tide": { tag: "tide", about: "a month of tides ringed by the moon" },
  "grain/wave": { tag: "wave", about: "one slow fold of colour" },
  "grain/eclipse": {
    tag: "eclipse",
    about: "a dark disc with light around its rim",
  },
  "grain/dunes": { tag: "dunes", about: "ridges lit along each crest" },
  "grain/curtain": {
    tag: "curtain",
    about: "upright folds that open and close",
  },
  "grain/strata": {
    tag: "strata",
    about: "uneven layers, each fading on its own",
  },
  "grain/bloom": {
    tag: "bloom",
    about: "soft pools of light drifting past each other",
  },
  "blue/pool": { tag: "pool", about: "a smooth blue field with one warm pool" },
  "blue/night": {
    tag: "night",
    about: "stars over a green and peach horizon",
  },
  "blue/fold": {
    tag: "fold",
    about: "a dark fold with an orange rim and a white point",
  },
  "blue/arc": { tag: "arc", about: "a bright blue arc and two stars" },
  "blue/dune": { tag: "dune", about: "one star over a lit ridge" },
  "blue/ribbon": { tag: "ribbon", about: "a pale ribbon that turns gold" },
  "blue/halo": { tag: "halo", about: "a thin warm arc over a soft glow" },
  "collage/bench": { tag: "bench", about: "a lab bench of graphs and ripples" },
  "collage/loom": { tag: "loom", about: "cloth, threads, and punched cards" },
  "collage/weather": {
    tag: "weather",
    about: "pressure, rain, cloud, and wind",
  },
  "collage/garden": {
    tag: "garden",
    about: "fronds, seeds, and ploughed rows",
  },
  "collage/facade": {
    tag: "facade",
    about: "arches, stairs, brick, and windows",
  },
  "curve/guilloche": {
    tag: "rosette",
    about: "banknote rosettes turning against each other",
  },
  "curve/harmonograph": {
    tag: "pendulum",
    about: "the line a pen leaves on two pendulums",
  },
  "curve/lissajous": { tag: "figure", about: "a table of Lissajous figures" },
  "curve/epicycle": {
    tag: "epicycle",
    about: "wheels on wheels drawing one closed line",
  },
  "growth/seedhead": {
    tag: "seed",
    about: "a seed head, each floret a turn past the last",
  },
  "growth/coral": {
    tag: "coral",
    about: "a coral maze grown from two chemicals",
  },
  "growth/herbarium": {
    tag: "plant",
    about: "plants grown from short rewriting rules",
  },
  "growth/ammonite": {
    tag: "shell",
    about: "a shell on a spiral that never stops",
  },
  "field/chladni": { tag: "plate", about: "sand gathering on a ringing plate" },
  "field/ripples": {
    tag: "ripple",
    about: "rings of water that add and cancel",
  },
  "field/magnet": { tag: "magnet", about: "filings turning toward the poles" },
  "field/wind": {
    tag: "wind",
    about: "paths that never cross, with gusts along them",
  },
  "tiling/truchet": {
    tag: "ribbon",
    about: "one tile turned at random, the ribbons always joining",
  },
  "tiling/penrose": {
    tag: "penrose",
    about: "two shapes that cover the plane and never repeat",
  },
  "tiling/starwork": {
    tag: "star",
    about: "woven stars whose points open and close",
  },
  "tiling/hyperbolic": {
    tag: "hyperbolic",
    about: "equal tiles in a curved space",
  },
  "chaos/lorenz": { tag: "lorenz", about: "a weather path that never repeats" },
  "chaos/silk": {
    tag: "silk",
    about: "one point hopping, counted like light on film",
  },
  "chaos/cascade": {
    tag: "cascade",
    about: "one answer splitting into two, four, then chaos",
  },
  "press/dither": { tag: "dither", about: "a soft form printed as dots" },
  "press/hatch": {
    tag: "hatch",
    about: "engraved lines swelling over a drawn form",
  },
  "press/stipple": {
    tag: "stipple",
    about: "ink dots gathered where the form turns dark",
  },
  "vista/hills": {
    tag: "hills",
    about: "layered hills, a big sky, and one small figure",
  },
  "vista/coast": { tag: "coast", about: "sea, a far mountain, and a meadow" },
  "horizon/moon": {
    tag: "moon",
    about: "a split horizon under a thin crescent",
  },
  "horizon/float": { tag: "float", about: "a plane hovering over a hazy sea" },
  "horizon/dune": {
    tag: "dune",
    about: "wind-written ground with a figure at the edge",
  },
  "horizon/tide": { tag: "tide", about: "a flat sky over rippled water" },
  "atelier/collage": {
    tag: "paper",
    about: "paper tiles with engraved lines, dots, and arcs",
  },
  "atelier/astrolabe": {
    tag: "engraving",
    about: "an engraved circle of fine ticks",
  },
  "atelier/dots": {
    tag: "dots",
    about: "a printed field of clay and ink dots",
  },
  "atelier/grid": {
    tag: "grid",
    about: "a ruled sheet with a few colored marks",
  },
};

const FAMILY_ABOUT: Record<Family, { tag: string; about: string }> = {
  cells: { tag: "cell", about: "cells packed like a living tissue" },
  dial: { tag: "instrument", about: "an engraved instrument" },
  grain: { tag: "field", about: "a slow field of colour" },
  collage: { tag: "collage", about: "cut paper laid in columns" },
  curve: { tag: "line", about: "one continuous mathematical line" },
  growth: { tag: "growth", about: "a form that grows by a rule" },
  field: { tag: "wave", about: "a field of waves that add and cancel" },
  tiling: { tag: "tile", about: "tiles that cover the plane" },
  chaos: { tag: "chaos", about: "a path that never repeats" },
  press: { tag: "print", about: "a form printed in ink" },
  vista: { tag: "landscape", about: "a wide landscape with one small figure" },
  horizon: { tag: "horizon", about: "a flat horizon under a large sky" },
  atelier: {
    tag: "atelier",
    about: "a sheet from a print studio, paper and a few marks",
  },
  blue: { tag: "gradient", about: "a smooth blue field of light" },
};

export interface PieceMeaning {
  tags: string[];
  /** One sentence. A stack says both things are happening in the same picture. */
  about: string;
}

function clause(layer: { family: Family; variant: string }): {
  tag: string;
  about: string;
} {
  return (
    VARIANT_ABOUT[`${layer.family}/${layer.variant}`] ??
    FAMILY_ABOUT[layer.family]
  );
}

function capital(value: string): string {
  return value.length === 0
    ? value
    : value.charAt(0).toUpperCase() + value.slice(1);
}

/** Tags and a sentence for one drawing or for several drawn at the same time. */
export function describePiece(
  layers: readonly { family: Family; variant: string }[]
): PieceMeaning {
  const parts = layers.map(clause);
  const tags: string[] = [];
  for (const part of parts) {
    if (!tags.includes(part.tag)) tags.push(part.tag);
  }
  if (parts.length === 0) return { tags: [], about: "" };
  if (parts.length > 3) {
    const head = tags.slice(0, 4);
    const rest = tags.length > head.length ? ", and the rest" : "";
    return {
      tags: head,
      about: `All of these at once: ${head.join(", ")}${rest}.`,
    };
  }
  if (parts.length === 1) {
    return { tags, about: `${capital(parts[0]?.about ?? "")}.` };
  }
  const last = parts[parts.length - 1]?.about ?? "";
  const earlier = parts
    .slice(0, -1)
    .map((part) => part.about)
    .join(", ");
  return {
    tags: tags.slice(0, 4),
    about: `${capital(earlier)}, and at the same time ${last}.`,
  };
}

export function reproduceLabel(layers: readonly { family: Family }[]): string {
  const top = layers[layers.length - 1] ?? layers[0];
  const name = top ? FAMILY_LABEL[top.family] : "Code";
  return `Reproduce · ${name}`;
}

/** 2 when the seed is even, 3 when it is odd. */
export function mixCount(seed: number): 2 | 3 {
  return Math.abs(seed) % 2 === 0 ? 2 : 3;
}

/**
 * Two layers under a photo: a grain or horizon wash, then the twin multiplied
 * on top. Without a twin, one structural family.
 */
export function reproduce(
  colors: readonly string[],
  twin?: TwinRef | null
): ArtLayer[] {
  const stamp = `${colors.join(",")}|${twin?.pattern ?? ""}|${twin?.variant ?? ""}`;
  const h = hash(stamp);
  const known = twin && isFamily(twin.pattern) ? twin : null;
  if (!known) {
    const family =
      STRUCTURAL_FAMILIES[h % STRUCTURAL_FAMILIES.length] ?? "curve";
    return [
      {
        family,
        variant: variantAt(family, h >>> 8),
        palette: paletteFor(family, colors),
        seed: drawSeed(h),
        blend: "normal",
        opacity: 1,
      },
    ];
  }
  const bottomFamily: Family = h % 2 === 0 ? "grain" : "horizon";
  const topFamily: Family = known.pattern as Family;
  const variant = (FAMILIES[topFamily] as readonly string[]).includes(
    known.variant
  )
    ? known.variant
    : variantAt(topFamily, h);
  return [
    {
      family: bottomFamily,
      variant: variantAt(bottomFamily, h >>> 8),
      palette: paletteFor(bottomFamily, colors),
      seed: drawSeed(h),
      blend: "normal",
      opacity: 1,
    },
    {
      family: topFamily,
      variant,
      palette: paletteFor(topFamily, colors),
      seed: known.seed >>> 0,
      blend: "multiply",
      opacity: 0.82,
    },
  ];
}

function poolFor(allow?: readonly Family[]): Family[] {
  const source = allow ?? COMBINE_FAMILIES;
  const pool = source.filter(
    (family, index, all) =>
      family !== "dial" && isFamily(family) && all.indexOf(family) === index
  );
  return pool.length > 0 ? pool : [...COMBINE_FAMILIES];
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const bag = [...items];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const swap = bag[i] as T;
    bag[i] = bag[j] as T;
    bag[j] = swap;
  }
  return bag;
}

function layered(
  families: readonly Family[],
  colors: readonly string[],
  random: () => number,
  later: { min: number; span: number }
): ArtLayer[] {
  return families.map((family, index) => {
    const variants = FAMILIES[family];
    const variant =
      variants[Math.floor(random() * variants.length)] ?? variants[0];
    const seed = Math.floor(random() * 100000);
    if (index === 0) {
      return {
        family,
        variant,
        palette: paletteFor(family, colors),
        seed,
        blend: "normal" as const,
        opacity: 1,
      };
    }
    const blend: Blend = random() < 0.5 ? "multiply" : "overlay";
    const opacity = later.min + random() * later.span;
    return {
      family,
      variant,
      palette: paletteFor(family, colors),
      seed,
      blend,
      opacity,
    };
  });
}

/** `count` distinct families. Dial is never included. Deterministic in `seed`. */
export function combine(
  colors: readonly string[],
  seed: number,
  count: 2 | 3,
  allow?: readonly Family[]
): ArtLayer[] {
  const random = mulberry32(seed);
  const bag = shuffle(poolFor(allow), random);
  const n = Math.min(count, bag.length);
  return layered(bag.slice(0, n), colors, random, { min: 0.55, span: 0.25 });
}

/** One layer per family except dial. First opaque; the rest stay faint. */
export function combineAll(
  colors: readonly string[],
  seed: number
): ArtLayer[] {
  const random = mulberry32(seed);
  return layered(COMBINE_FAMILIES, colors, random, { min: 0.28, span: 0.12 });
}

/**
 * Lightbox shuffle. Roll 0 reproduces. Later rolls combine 2 or 3 families.
 * Every 4th shuffle (roll % 4 === 0, roll > 0) stacks every family and stays still.
 */
export function layersForRoll(
  colors: readonly string[],
  twin: TwinRef | null | undefined,
  roll: number,
  seed: number
): RollArt {
  if (roll <= 0) {
    const layers = reproduce(colors, twin);
    return { layers, animate: true, label: reproduceLabel(layers) };
  }
  const mixSeed = seed + roll * 997;
  if (roll % 4 === 0) {
    const layers = combineAll(colors, mixSeed);
    return { layers, animate: false, label: "All" };
  }
  const layers = combine(colors, mixSeed, mixCount(mixSeed));
  return { layers, animate: true, label: stackLabel(layers) };
}
