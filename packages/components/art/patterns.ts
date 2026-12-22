import cranes from "./cranes.png";
import daisy from "./daisy.png";
import fruit from "./fruit.png";
import iznik from "./iznik.png";
import jasmine from "./jasmine.png";

export interface ArtPattern {
  src: string;
  title: string;
  /** Colors from the pattern, for the loose pixels in the page margins. */
  colors: readonly [string, string, string];
}

/**
 * Public domain textiles (The Met, CC0), drawn by art/generate.mjs. The museum
 * records are on aesthetic.duyet.net, where the footer credit links.
 */
export const PATTERNS = {
  daisy: {
    src: daisy,
    title: "Daisy, William Morris",
    colors: ["#8fa67a", "#d98a4a", "#d9694f"],
  },
  jasmine: {
    src: jasmine,
    title: "Jasmine, William Morris",
    colors: ["#7f9384", "#a9b48c", "#d6cf8e"],
  },
  fruit: {
    src: fruit,
    title: "Fruit, William Morris",
    colors: ["#7d8cab", "#8a8f6a", "#b07a86"],
  },
  iznik: {
    src: iznik,
    title: "Iznik tile panel",
    colors: ["#2c4f9e", "#7ea3cf", "#b5643c"],
  },
  cranes: {
    src: cranes,
    title: "Cranes and waves, Minton tile",
    colors: ["#46549a", "#6f7fc4", "#c9cfe8"],
  },
} as const satisfies Record<string, ArtPattern>;

export type ArtName = keyof typeof PATTERNS;

/** Every app shows the cranes at night. */
export const DARK_ART: ArtName = "cranes";
