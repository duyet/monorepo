/**
 * Small copies of the covers that live in `public/media`.
 *
 * Originals go up to 10 MB, far too much for a list. The build writes the
 * copies (`scripts/generate-covers.ts`) and the lists ask for them here. Plain
 * strings only, because this is part of the client bundle.
 *
 * A post without a cover gets a plate: a picture drawn by `@duyet/art` in the
 * same script, in the same sizes.
 */

import { ogCardName } from "./og";

export const COVER_SIZES = {
  row: { width: 216, height: 144 },
  lead: { width: 1360, height: 680 },
} as const;

export type CoverSize = keyof typeof COVER_SIZES;

const LOCAL = /^\/media\/.+\.(png|jpe?g|webp)$/i;

/** Where the small copy of a cover is, or the cover itself if it has none. */
export function coverUrl(thumbnail: string, size: CoverSize): string {
  return LOCAL.test(thumbnail)
    ? `${thumbnail.replace("/media/", "/covers/")}.${size}.webp`
    : thumbnail;
}

/** Where the drawn picture of a post without a cover is. */
export function plateUrl(slug: string, size: CoverSize): string {
  return `/covers/plates/${ogCardName(slug)}.${size}.webp`;
}
