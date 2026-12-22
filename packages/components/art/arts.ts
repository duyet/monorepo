import type { ArtFamily, Palette } from "./engine";

export interface ArtSpec {
  pattern: ArtFamily;
  variant: string;
  palette: string | Palette;
  seed: number;
  /** Plain color until the art is drawn. Needed when `palette` is an object. */
  base?: string;
  /** Centers a dial, for art with a logo in the middle. */
  centered?: boolean;
}

/** Main color of each palette: the placeholder until the art is drawn. */
const BASE_COLOR: Record<string, string> = {
  Madder: "#9c2430",
  Kelp: "#2a6654",
  Iodine: "#a45d17",
  Ink: "#34517f",
  Straw: "#ecd488",
  Rust: "#cf6a3f",
  Slate: "#8ba6c0",
  Night: "#30453c",
  Ember: "#c65a2f",
  Tide: "#4c86ad",
  Fern: "#7a9a52",
  Dusk: "#a9577a",
  Coal: "#5b2116",
  Lagoon: "#2f7f78",
  Quarry: "#d9c7a0",
  Harbour: "#7f9fb0",
  Orchard: "#e7c66b",
  Graphite: "#a19d94",
};

/** The plain color that holds the place of a picture. */
export const baseOf = ({ base, palette }: ArtSpec): string | undefined =>
  base ?? (typeof palette === "string" ? BASE_COLOR[palette] : undefined);

export interface SiteArt extends ArtSpec {
  title: string;
  /** Colors of the loose pixels in the page margins. */
  mist: readonly [string, string, string];
}

/** One picture per app, for the footer and the page margins. */
export const SITE_ARTS = {
  dunes: {
    pattern: "grain",
    variant: "dunes",
    palette: "Lagoon",
    seed: 12,
    title: "Dunes",
    mist: ["#e38a4f", "#2f7f78", "#c9b67c"],
  },
  library: {
    pattern: "collage",
    variant: "library",
    palette: "Harbour",
    seed: 9,
    title: "Library",
    mist: ["#3f6f8f", "#e0a03c", "#7f9fb0"],
  },
  garden: {
    pattern: "collage",
    variant: "garden",
    palette: "Quarry",
    seed: 7,
    title: "Garden",
    mist: ["#6b9a63", "#7393bd", "#c95f36"],
  },
  leaf: {
    pattern: "cells",
    variant: "leaf",
    palette: "Kelp",
    seed: 7,
    title: "Leaf skin",
    mist: ["#5c9276", "#a6c49a", "#e07a3a"],
  },
  weather: {
    pattern: "collage",
    variant: "weather",
    palette: "Orchard",
    seed: 7,
    title: "Weather",
    mist: ["#c4522b", "#e7c66b", "#9db08a"],
  },
  loom: {
    pattern: "collage",
    variant: "loom",
    palette: "Harbour",
    seed: 4,
    title: "Loom",
    mist: ["#3f6f8f", "#b8c7cf", "#e0a03c"],
  },
  night: {
    pattern: "cells",
    variant: "diatom",
    palette: "Ink",
    seed: 4,
    title: "Diatoms",
    mist: ["#34517f", "#6282ab", "#e8a13c"],
  },
} as const satisfies Record<string, SiteArt>;

export type ArtName = keyof typeof SITE_ARTS;

/** Every app shows this one in dark mode. */
export const DARK_ART: ArtName = "night";

/** Art of the big words that open the small apps. */
export const WORD_ARTS = {
  homelab: { pattern: "grain", variant: "dunes", palette: "Ember", seed: 7 },
  insights: { pattern: "grain", variant: "curtain", palette: "Tide", seed: 7 },
  timeline: { pattern: "grain", variant: "curtain", palette: "Dusk", seed: 7 },
  "x algo": {
    pattern: "cells",
    variant: "culture",
    palette: "Madder",
    seed: 4,
  },
  "ai %": { pattern: "grain", variant: "strata", palette: "Lagoon", seed: 7 },
  coffee: { pattern: "grain", variant: "strata", palette: "Coal", seed: 7 },
  photos: {
    pattern: "collage",
    variant: "weather",
    palette: "Orchard",
    seed: 7,
  },
  aesthetic: {
    pattern: "collage",
    variant: "garden",
    palette: "Quarry",
    seed: 7,
  },
} as const satisfies Record<string, ArtSpec>;

export type ArtWord = keyof typeof WORD_ARTS;

/** Pairs of variant and palette that work at the size of a card. */
const CARDS: readonly [ArtFamily, string, string][] = [
  ["dial", "compass", "Rust"],
  ["collage", "loom", "Harbour"],
  ["grain", "dunes", "Fern"],
  ["cells", "culture", "Madder"],
  ["dial", "gauge", "Slate"],
  ["collage", "facade", "Quarry"],
  ["grain", "curtain", "Dusk"],
  ["cells", "leaf", "Kelp"],
  ["dial", "sundial", "Straw"],
  ["collage", "weather", "Orchard"],
  ["grain", "bloom", "Lagoon"],
  ["cells", "stem", "Iodine"],
  ["dial", "tide", "Rust"],
  ["collage", "garden", "Quarry"],
  ["grain", "strata", "Coal"],
  ["cells", "fibre", "Ink"],
  ["dial", "orrery", "Night"],
  ["grain", "eclipse", "Tide"],
];

/** Art by position, so neighbors in a list never look alike. */
export function artAt(index: number): ArtSpec {
  const [pattern, variant, palette] = CARDS[index % CARDS.length];
  return { pattern, variant, palette, seed: 3 + index };
}

/**
 * A small stable number for a string: FNV-1a, then a mix so that names that
 * differ by one letter land far apart.
 */
export function hashOf(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * What a cover can be. The pick depends on the order and the length of these
 * lists, so any change here redraws covers that readers already know.
 */
const COVERS: readonly {
  pattern: ArtFamily;
  variants: readonly string[];
  palettes: readonly string[];
}[] = [
  {
    pattern: "cells",
    variants: "tissue leaf stem fibre culture onion neuron diatom".split(" "),
    palettes: ["Madder", "Kelp", "Iodine", "Ink"],
  },
  {
    pattern: "dial",
    variants:
      "compass astrolabe gauge orrery sundial tide clockwork sliderule starchart".split(
        " "
      ),
    palettes: ["Straw", "Rust", "Slate", "Night"],
  },
  {
    pattern: "grain",
    variants: "wave eclipse dunes curtain strata bloom smoke beams petal".split(
      " "
    ),
    palettes: ["Ember", "Tide", "Fern", "Dusk", "Coal", "Lagoon"],
  },
  {
    pattern: "collage",
    variants: "bench loom weather garden facade harbour circuit library".split(
      " "
    ),
    palettes: ["Quarry", "Harbour", "Orchard", "Graphite"],
  },
];

/** Art by name: a post or project keeps its picture wherever it is shown. */
export function artFor(key: string): ArtSpec {
  const pick = <T>(list: readonly T[], salt: string): T =>
    list[hashOf(`${salt}:${key}`) % list.length];
  const { pattern, variants, palettes } = pick(COVERS, "family");
  return {
    pattern,
    variant: pick(variants, "variant"),
    palette: pick(palettes, "palette"),
    seed: hashOf(key) % 100_000,
  };
}
