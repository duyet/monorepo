#!/usr/bin/env tsx
/**
 * Prebuild script: writes the small copies of post covers that the lists show,
 * into `public/covers/`. A copy newer than its original is kept.
 */

import { mkdir, readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { COVER_SIZES, type CoverSize, coverUrl } from "../lib/covers";

const PUBLIC_DIR = join(import.meta.dirname, "..", "public");

const changedAt = async (file: string) =>
  (await stat(file).catch(() => null))?.mtimeMs ?? 0;

async function main() {
  const posts: { thumbnail?: string | null }[] = JSON.parse(
    await readFile(join(PUBLIC_DIR, "posts-data.json"), "utf8")
  );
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
  console.log(`[covers] wrote ${written} files`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
