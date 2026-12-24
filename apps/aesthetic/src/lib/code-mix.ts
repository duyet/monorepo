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
} as const;

export type Family = keyof typeof FAMILIES;

export const FAMILY_ORDER = Object.keys(FAMILIES) as Family[];

/** Stacks skip dial: an instrument reads wrong under other drawings. */
export const COMBINE_FAMILIES: readonly Family[] = FAMILY_ORDER.filter(
  (family) => family !== "dial"
);

/** A single drawing when a photo has no twin. Not a wash or an instrument. */
export const STRUCTURAL_FAMILIES: readonly Family[] = FAMILY_ORDER.filter(
  (family) => family !== "dial" && family !== "grain" && family !== "horizon"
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
