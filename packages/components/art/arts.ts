import type { ArtFamily } from "./engine";

export interface ArtSpec {
  pattern: ArtFamily;
  variant: string;
  palette: string;
  seed: number;
}

/** Main color of each palette: the placeholder until the art is drawn. */
export const BASE_COLOR: Record<string, string> = {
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
  Quarry: "#7393bd",
  Harbour: "#3f6f8f",
  Orchard: "#c4522b",
};

export interface SiteArt extends ArtSpec {
  title: string;
  /** Colors of the loose pixels in the page margins. */
  mist: readonly [string, string, string];
}

/** One picture per app, for the footer and the page margins. */
export const SITE_ARTS = {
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
    variant: "fibre",
    palette: "Ink",
    seed: 7,
    title: "Night water",
    mist: ["#34517f", "#6282ab", "#e8a13c"],
  },
} as const satisfies Record<string, SiteArt>;

export type ArtName = keyof typeof SITE_ARTS;

/** Every app shows this one in dark mode. */
export const DARK_ART: ArtName = "night";

/** Art of the big words that open a page. */
export const WORD_ARTS = {
  duyet: { pattern: "cells", variant: "leaf", palette: "Kelp", seed: 7 },
  blog: { pattern: "grain", variant: "dunes", palette: "Tide", seed: 7 },
  notes: { pattern: "grain", variant: "dunes", palette: "Lagoon", seed: 7 },
  topics: { pattern: "cells", variant: "stem", palette: "Iodine", seed: 7 },
  projects: { pattern: "cells", variant: "tissue", palette: "Madder", seed: 5 },
  series: { pattern: "collage", variant: "loom", palette: "Harbour", seed: 4 },
  categories: { pattern: "grain", variant: "dunes", palette: "Fern", seed: 7 },
  archive: { pattern: "grain", variant: "strata", palette: "Ember", seed: 7 },
  search: { pattern: "grain", variant: "dunes", palette: "Dusk", seed: 5 },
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

/** A small stable number for a string (FNV-1a). */
export function hashOf(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

/** Art by name: a post or project keeps its picture wherever it is shown. */
export function artFor(key: string): ArtSpec {
  const h = hashOf(key);
  return { ...artAt(h % CARDS.length), seed: 1 + (h % 89) };
}
