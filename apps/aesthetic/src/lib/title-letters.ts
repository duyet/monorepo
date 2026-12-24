import { FAMILIES, type Family } from "./code-mix";

/** One style per letter of the page title. Order is the word, left to right. */
const STYLES: readonly { family: Family; variant: string }[] = [
  { family: "cells", variant: "tissue" },
  { family: "curve", variant: "guilloche" },
  { family: "tiling", variant: "truchet" },
  { family: "grain", variant: "dunes" },
  { family: "collage", variant: "garden" },
  { family: "press", variant: "hatch" },
  { family: "growth", variant: "seedhead" },
  { family: "atelier", variant: "dots" },
  { family: "field", variant: "ripples" },
];

export interface TitleLetter {
  char: string;
  family: Family;
  variant: string;
  seed: number;
}

/** The word "aesthetic", each character a different drawing. */
export function titleLetters(word = "aesthetic"): TitleLetter[] {
  return [...word].map((char, i) => {
    const style = STYLES[i % STYLES.length];
    if (!style) throw new Error("title has no styles");
    return { char, ...style, seed: 11 + i * 17 };
  });
}

export function titleStylesExist(): boolean {
  return STYLES.every((style) =>
    (FAMILIES[style.family] as readonly string[]).includes(style.variant)
  );
}
