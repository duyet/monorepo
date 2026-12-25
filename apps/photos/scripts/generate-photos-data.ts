#!/usr/bin/env tsx
/**
 * Prebuild script: Fetch photos from all providers and write to public/photos-data.json.
 * This runs at build time so the Vite SPA can load photo data as a static JSON file.
 *
 * Usage: bun scripts/generate-photos-data.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAllPhotos } from "../lib/photo-provider";
import { addMissingPhotos, photosDataExitCode } from "./photos-data-result";

const outputDir = join(import.meta.dirname!, "../public");
const outputPath = join(outputDir, "photos-data.json");
const tokenConfigured = Boolean(process.env.UNSPLASH_ACCESS_KEY);

console.log("Generating photos data...");

function writePhotos(photos: readonly unknown[]) {
  writeFileSync(outputPath, `${JSON.stringify(photos, null, 2)}\n`, "utf-8");
}

function readExistingPhotos(): { id: string; created_at: string }[] {
  try {
    const parsed = JSON.parse(readFileSync(outputPath, "utf-8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function refuseEmptyGallery() {
  console.error(
    "Refusing to publish an empty gallery while UNSPLASH_ACCESS_KEY is set"
  );
  process.exit(1);
}

try {
  mkdirSync(outputDir, { recursive: true });
  const existing = readExistingPhotos();
  if (!tokenConfigured) {
    console.log(
      `No UNSPLASH_ACCESS_KEY. Keeping ${existing.length} photos from the git list.`
    );
    if (photosDataExitCode(existing, tokenConfigured) !== 0) {
      refuseEmptyGallery();
    }
  } else {
    const photos = addMissingPhotos(existing, await getAllPhotos());
    writePhotos(photos);
    const added = photos.length - existing.length;
    console.log(
      `✓ Wrote ${photos.length} photos to ${outputPath} (${added} new)`
    );
    if (photosDataExitCode(photos, tokenConfigured) !== 0) {
      refuseEmptyGallery();
    }
  }
} catch (err) {
  console.error("Failed to generate photos data:", err);
  const existing = readExistingPhotos();
  if (existing.length > 0) {
    console.log(`Keeping ${existing.length} photos already on disk`);
  } else {
    writePhotos([]);
    console.log("✓ Wrote empty photos-data.json as fallback");
    if (photosDataExitCode([], tokenConfigured) !== 0) {
      refuseEmptyGallery();
    }
  }
}
