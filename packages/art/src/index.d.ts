export type Family = "cells" | "dial" | "grain" | "collage"
/** `plate`: engraved and painted plates on panels of different paper. */
export type Pattern = Family | "plate" | "curve" | "growth" | "field" | "tiling" | "chaos"
export type Site = "anyrouter" | "duyet"
/** Hex colours under the names one family's drawings use; see `palettes` in PATTERNS. */
export type Palette = Record<string, string | string[]>
/** Every colour a plate is mixed from, by role. `paper` lies under a card's type. */
export type PlatePalette = Record<
  "paper" | "pale" | "tint" | "second" | "deep" | "ink" | "chalk" | "spot",
  string
>
/** The roles in the order their weights are stored. */
export const ROLES: readonly (keyof PlatePalette)[]
/** What a post knows that its plate can show. Leave out what is not known: nothing is guessed. */
export interface PlateFacts {
  /** What the subject counts; see `counts` in MEANING. */
  n?: number
  /** `diptych`: where the cut stands, 0 to 1. */
  share?: number
}
/** The hidden meaning of each plate, in one line, and what a fact changes in it. */
export const MEANING: Record<string, { caption: string; counts: string }>
export const SUBJECTS: readonly string[]
/** Words of a slug or title, and the subject each picks. */
export const WORDS: readonly (readonly [words: string, subject: string])[]
/** The subject the words of a slug or title name, if any. */
export function subjectOf(text: string): string | undefined

export interface PatternInfo {
  name: string
  /** The moment, in seconds, a still picture shows. */
  still: number
  variants: Record<string, { name: string; note: string }>
  palettes: Record<string, Palette>
}
export const PATTERNS: Record<Pattern, PatternInfo>

export interface Cover {
  pattern: Family | "plate"
  variant: string
  palette: string
  seed: number
}
export interface CoverOptions {
  site?: Site
  /** Which frozen list to pick from. Leave it out unless the slug was published with another one. */
  edition?: number
}
/** The newest edition per site, for things made today. Store the number with what you publish. */
export const LATEST: Readonly<Record<Site, number>>
/** The same slug, site and edition give the same picture for ever. */
export function coverFor(slug: string, options?: CoverOptions): Cover
/** The colour to show until the picture is drawn, and a paper and ink for type beside it. */
export function coloursOf(cover: { pattern: Pattern; palette: string | Palette }): {
  plain: string
  paper: string
  ink: string
}
export function hashOf(text: string): number
/** A palette per family from five hex colours, dark to light, and an accent. */
export function paletteFrom(colours: readonly string[], accent?: string): Record<Family, Palette>

/** The part of a 2D canvas the engine needs. A browser canvas and `@napi-rs/canvas` both fit. */
export interface CanvasLike {
  width: number
  height: number
  // biome-ignore lint/suspicious/noExplicitAny: each canvas library has its own context type
  getContext(type: "2d"): any
}
export interface ArtOptions {
  pattern?: Pattern
  variant?: string
  palette?: string | Palette
  seed?: number
  /** 0 (none) to 1 (heavy). */
  grain?: number
  /** An element on top of the canvas; dials centre behind it. */
  card?: { x: number; y: number; w: number; h: number } | null
  /** Plates: numbers to encode in the drawing. */
  facts?: PlateFacts
  /** Plates: draw bare paper of this role instead of a picture, to set type on. */
  ground?: keyof PlatePalette
  /** Plates: pixels per unit, when the canvas is scaled. `draw` sets it. */
  scale?: number
  /** Font of the dial numerals. */
  font?: string
}
export interface CreateOptions extends ArtOptions {
  w: number
  h: number
  /** Needed outside a browser. */
  createCanvas?: (w: number, h: number) => CanvasLike
}
/** Draws one still frame at a time; runs in Node with any canvas library. */
export function create(options: CreateOptions): {
  still: number
  // biome-ignore lint/suspicious/noExplicitAny: each canvas library has its own context type
  frame(ctx: any, t?: number): void
  setGrain(grain: number): void
}
/** Draws into a canvas in the page and animates it. Returns a function that stops it. */
export function draw(
  canvas: HTMLCanvasElement,
  options?: ArtOptions & { animate?: boolean; time?: number },
): () => void
