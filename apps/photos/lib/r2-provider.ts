import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type R2PhotoRecord, toR2Photo } from "./r2-cdn";
import type { Photo } from "./types";

export const R2_MANIFEST_PATH = join(
  import.meta.dirname,
  "../data/r2-photos.json"
);

function isRecord(value: unknown): value is R2PhotoRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as R2PhotoRecord;
  return (
    typeof record.id === "string" &&
    typeof record.hash === "string" &&
    typeof record.created_at === "string" &&
    typeof record.width === "number" &&
    typeof record.height === "number" &&
    (record.source === "local" || record.source === "cloudinary") &&
    typeof record.source_id === "string"
  );
}

/** Photos already resized and stored on the R2 CDN. Missing file means none yet. */
export async function getAllR2Photos(): Promise<Photo[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(R2_MANIFEST_PATH, "utf-8"));
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isRecord).map((record) => toR2Photo(record));
}
