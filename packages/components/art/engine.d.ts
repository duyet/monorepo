export type ArtFamily = "cells" | "dial" | "grain" | "collage";

/** Colors of a picture, for one family each. */
export type Palette =
  | { tissue: readonly string[]; wall: string; stain: string; spot: string }
  | {
      left: string;
      right: string;
      ink: string;
      face: string;
      accent: string;
      /** Colors of the hoops of an armillary. */
      hoops?: readonly string[];
    }
  | { back: string; colors: readonly [string, string, string] }
  | {
      flat: readonly string[];
      dark: string;
      graph: string;
      stone: string;
      shell: string;
      ink: string;
      accent: string;
    };

export interface CreateOptions {
  pattern: ArtFamily;
  variant: string;
  /** A key of PATTERNS[pattern].palettes, or the colors themselves. */
  palette: string | Palette;
  seed: number;
  /** Film grain, 0 to 1. */
  grain?: number;
  w: number;
  h: number;
  /** Set when something sits on top: dials then center behind it. */
  card?: object | null;
  /** Font of the numerals on dials. */
  font?: string;
}

export interface Picture {
  /** Draws the picture as it looks `t` seconds in. */
  frame(ctx: CanvasRenderingContext2D, t?: number): void;
  /** The time with the best still. */
  still: number;
}

export function create(options: CreateOptions): Picture;

/** Seeded gradient noise in three dimensions, about -1 to 1. */
export function noise(
  seed: number
): (x: number, y: number, z?: number) => number;

export const PATTERNS: Record<
  ArtFamily,
  {
    variants: Record<string, { name: string; note: string }>;
    palettes: Record<string, unknown>;
  }
>;
