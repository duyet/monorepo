import type { Photo } from "./types";

/** Public CDN already attached to the `duyet` R2 bucket. */
export const DEFAULT_R2_ORIGIN = "https://storage.duyet.net";

/** Keeps the photo library off the other objects in that bucket. */
export const DEFAULT_R2_PREFIX = "photos";

export const R2_VARIANTS = [
  "raw",
  "full",
  "regular",
  "small",
  "thumb",
] as const;
export type R2Variant = (typeof R2_VARIANTS)[number];

export interface R2PhotoRecord {
  id: string;
  hash: string;
  created_at: string;
  width: number;
  height: number;
  bytes?: number;
  description?: string | null;
  alt_description?: string | null;
  source: "local" | "cloudinary";
  source_id: string;
  exif?: Photo["exif"];
}

export function r2Origin(): string {
  return (process.env.PHOTOS_CDN_URL || DEFAULT_R2_ORIGIN).replace(/\/$/, "");
}

export function r2PhotoPrefix(): string {
  return (process.env.R2_PHOTO_PREFIX || DEFAULT_R2_PREFIX).replace(
    /^\/|\/$/g,
    ""
  );
}

/** Stable object name. The hash is in the path so a replaced file gets a new URL. */
export function r2ObjectKey(
  id: string,
  hash: string,
  variant: R2Variant
): string {
  const ext = variant === "raw" ? "jpg" : "webp";
  return `${r2PhotoPrefix()}/${id}/${hash}/${variant}.${ext}`;
}

export function r2PublicUrl(
  id: string,
  hash: string,
  variant: R2Variant,
  origin = r2Origin()
): string {
  return `${origin}/${r2ObjectKey(id, hash, variant)}`;
}

export function r2PhotoSlug(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return (base || "photo").slice(0, 80);
}

export function toR2Photo(record: R2PhotoRecord, origin = r2Origin()): Photo {
  const url = (variant: R2Variant) =>
    r2PublicUrl(record.id, record.hash, variant, origin);
  const full = url("full");

  return {
    id: `r2-${record.id}`,
    provider: "r2",
    created_at: record.created_at,
    width: record.width,
    height: record.height,
    description: record.description ?? null,
    alt_description: record.alt_description ?? null,
    format: "webp",
    bytes: record.bytes,
    urls: {
      raw: url("raw"),
      full,
      regular: url("regular"),
      small: url("small"),
      thumb: url("thumb"),
    },
    links: {
      html: full,
      download: url("raw"),
      download_location: url("raw"),
    },
    likes: 0,
    exif: record.exif,
    user: {
      id: "r2",
      username: "_duyet",
      name: "Duyet",
    },
  };
}
