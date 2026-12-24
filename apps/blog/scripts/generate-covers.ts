#!/usr/bin/env tsx
/**
 * Prebuild script: writes the small copies of post covers that the lists show,
 * into `public/covers/`. A copy newer than its original is kept. Posts without
 * a cover get a plate there, drawn by `@duyet/art`, and a share card with the
 * same plate in `public/og/`.
 *
 * Slugs as arguments redraw the plates and cards of those posts and nothing
 * else. `generate-og.ts --only=<slug>` calls it that way.
 */

import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type PlatePost, platesFor } from "@duyet/art/posts";
import { renderPlate, renderPlateCard } from "@duyet/art/render";
import sharp from "sharp";
import { COVER_SIZES, type CoverSize, coverUrl, plateUrl } from "../lib/covers";
import { cardTitle, ogCardPath } from "../lib/og";

const PUBLIC_DIR = join(import.meta.dirname, "..", "public");
/** What each plate on disk shows, so an unchanged one is not drawn again. */
const PLATES_CACHE = join(import.meta.dirname, "..", ".plates-cache.json");
/** Raise it when the drawings change. */
const PLATES_VERSION = 1;
/** Lists show a plate small: draw it at twice the size, then reduce it. */
const PLATE_SCALE: Record<CoverSize, number> = { row: 2, lead: 1 };

const changedAt = async (file: string) =>
  (await stat(file).catch(() => null))?.mtimeMs ?? 0;

type CoverPost = PlatePost & {
  title?: string;
  thumbnail?: string | null;
};

async function drawPlates(
  posts: CoverPost[],
  redraw: readonly string[]
): Promise<number> {
  const cache: Record<string, string> = await readFile(PLATES_CACHE, "utf8")
    .then(JSON.parse)
    .catch(() => ({}));
  const plates = platesFor(posts);
  let written = 0;
  const write = async (
    url: string,
    drawing: unknown[],
    draw: () => Promise<Buffer>
  ) => {
    const key = JSON.stringify([PLATES_VERSION, ...drawing]);
    const target = join(PUBLIC_DIR, url);
    if (cache[url] === key && (await changedAt(target))) return;
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, await draw());
    cache[url] = key;
    written++;
  };
  for (const post of posts) {
    const { slug, thumbnail } = post;
    if (redraw.length > 0 && !redraw.includes(slug)) continue;
    const card = ogCardPath(slug);
    // `generate-og.ts` writes over the card of a post that has a thumbnail.
    if (thumbnail?.trim() || redraw.length > 0) delete cache[card];
    const plate = plates.get(slug);
    if (!plate || thumbnail?.trim()) continue;
    const title = cardTitle(post);
    for (const size of Object.keys(COVER_SIZES) as CoverSize[]) {
      const { width, height } = COVER_SIZES[size];
      const url = plateUrl(slug, size);
      if (redraw.length > 0) delete cache[url];
      await write(url, [plate], async () => {
        const scale = PLATE_SCALE[size];
        const image = await renderPlate(plate, width * scale, height * scale);
        return image.resize(width, height).webp({ quality: 80 }).toBuffer();
      });
    }
    await write(card, [plate, title], () => renderPlateCard(title, plate));
  }
  await writeFile(PLATES_CACHE, JSON.stringify(cache));
  return written;
}

async function main() {
  const posts: CoverPost[] = JSON.parse(
    await readFile(join(PUBLIC_DIR, "posts-data.json"), "utf8")
  );
  const redraw = process.argv.slice(2);
  if (redraw.length > 0) {
    console.log(`[covers] redrew ${await drawPlates(posts, redraw)} plates`);
    return;
  }
  const thumbnails = new Set(posts.map((post) => post.thumbnail?.trim() ?? ""));
  let written = 0;
  for (const thumbnail of thumbnails) {
    const source = join(PUBLIC_DIR, thumbnail);
    for (const size of Object.keys(COVER_SIZES) as CoverSize[]) {
      const url = coverUrl(thumbnail, size);
      if (url === thumbnail) continue;
      const changed = await changedAt(source);
      if (!changed) {
        // The page falls back to drawn art, so a wrong path is not fatal.
        console.warn(`[covers] missing: ${thumbnail}`);
        break;
      }
      const target = join(PUBLIC_DIR, url);
      if ((await changedAt(target)) > changed) continue;
      await mkdir(dirname(target), { recursive: true });
      await sharp(source)
        .rotate()
        .resize({ ...COVER_SIZES[size], fit: "cover", position: "top" })
        .webp({ quality: 80 })
        .toFile(target);
      written++;
    }
  }
  const plates = await drawPlates(posts, []);
  console.log(`[covers] wrote ${written} files and ${plates} plates`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
