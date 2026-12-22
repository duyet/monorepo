export type ArtFamily = "cells" | "dial" | "grain" | "collage";

export interface CreateOptions {
  pattern: ArtFamily;
  variant: string;
  palette: string;
  seed: number;
  /** Film grain, 0 to 1. */
  grain?: number;
  w: number;
  h: number;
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
