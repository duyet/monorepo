import { type ArtSpec, hashOf } from "@duyet/components/art/arts";

/**
 * Ready pictures of the art that must show at once. `row` is a thumbnail in a
 * list; `panel` waits behind the moving picture on the home page. `zoom` and
 * the size in CSS pixels match what the page would draw.
 */
export const STILLS = {
  row: { width: 72, height: 48, zoom: 2 },
  panel: { width: 640, height: 256, zoom: 1 },
} as const;

export type StillSize = keyof typeof STILLS;

/** The name holds a hash of the art, so a new picture gets a new name. */
export const stillUrl = (art: ArtSpec, size: StillSize): string =>
  `/art/${size}-${art.variant}-${hashOf(JSON.stringify(art)).toString(36)}.webp`;
