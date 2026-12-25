#!/usr/bin/env tsx
/**
 * Resize local files and/or the Cloudinary library, then upload every size to R2.
 *
 * The site keeps serving Unsplash. This manifest is the R2 half.
 * Once it has photos, the Cloudinary API is no longer read at build time.
 *
 *   pnpm --filter photos run r2:publish
 *   pnpm --filter photos run r2:publish -- --dir ~/pictures
 *
 * Requires CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (root .env.local).
 * Cloudinary is included only when CLOUDINARY_CLOUD_NAME is set.
 * Objects land at $PHOTOS_CDN_URL/photos/<id>/<hash>/<size>.webp
 * which is https://storage.duyet.net by default.
 */
import { createHash } from "node:crypto";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";
import {
  type R2PhotoRecord,
  type R2Variant,
  r2ObjectKey,
  r2PhotoSlug,
} from "../lib/r2-cdn";
import { R2_MANIFEST_PATH } from "../lib/r2-provider";

function loadEnvFile(path: string) {
  try {
    const text = readFileSync(path, "utf-8");
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("="))
        continue;
      const eq = trimmed.indexOf("=");
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // The file is optional. A shell export still works.
  }
}

loadEnvFile(join(import.meta.dirname, "../../../.env.local"));

const IMAGE_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
]);

const { values } = parseArgs({
  options: {
    dir: { type: "string", default: join(import.meta.dirname, "../incoming") },
  },
});

const bucket = process.env.R2_BUCKET || "duyet";

function readManifest(): R2PhotoRecord[] {
  try {
    const parsed = JSON.parse(readFileSync(R2_MANIFEST_PATH, "utf-8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sourceKey(
  record: Pick<R2PhotoRecord, "source" | "source_id">
): string {
  return `${record.source}:${record.source_id}`;
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex").slice(0, 12);
}

function createdAtFromBytes(bytes: Buffer, fallback: Date): string {
  const text = bytes
    .subarray(0, Math.min(bytes.length, 128_000))
    .toString("latin1");
  const match = text.match(
    /(20\d{2}|19\d{2}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/
  );
  if (!match) return fallback.toISOString();
  const date = new Date(
    `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}`
  );
  return Number.isNaN(date.getTime())
    ? fallback.toISOString()
    : date.toISOString();
}

async function putObject(key: string, body: Buffer, contentType: string) {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !token) {
    throw new Error(
      "Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN before publishing"
    );
  }
  const encoded = key.split("/").map(encodeURIComponent).join("/");
  const url = `https://api.cloudflare.com/client/v4/accounts/${account}/r2/buckets/${bucket}/objects/${encoded}`;
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
    body,
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 240);
    throw new Error(
      `R2 upload failed for ${key}: ${response.status} ${detail}`
    );
  }
}

async function renderVariants(bytes: Buffer): Promise<{
  width: number;
  height: number;
  files: Record<R2Variant, Buffer>;
}> {
  const pipeline = () => sharp(bytes, { failOn: "none" }).rotate();
  const meta = await pipeline().metadata();
  const [raw, full, regular, small, thumb] = await Promise.all([
    pipeline()
      .resize({ width: 4000, withoutEnlargement: true })
      .jpeg({ quality: 90, mozjpeg: true })
      .toBuffer(),
    pipeline()
      .resize({ width: 2400, withoutEnlargement: true })
      .webp({ quality: 90 })
      .toBuffer(),
    pipeline()
      .resize({ width: 1080, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer(),
    pipeline()
      .resize({ width: 400, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer(),
    pipeline()
      .resize({ width: 200, height: 200, fit: "cover" })
      .webp({ quality: 80 })
      .toBuffer(),
  ]);
  return {
    width: meta.width ?? 0,
    height: meta.height ?? 0,
    files: { raw, full, regular, small, thumb },
  };
}

async function publishOne(
  bytes: Buffer,
  source: R2PhotoRecord["source"],
  sourceId: string,
  slug: string,
  previous: R2PhotoRecord | undefined,
  usedIds: Set<string>,
  fallbackDate: Date,
  description?: string | null
): Promise<R2PhotoRecord> {
  const hash = sha256(bytes);
  if (previous && previous.hash === hash) {
    usedIds.add(previous.id);
    console.log(`   · ${previous.id} unchanged`);
    return previous;
  }

  let id = previous?.id ?? r2PhotoSlug(slug);
  if (!previous) {
    let n = 2;
    while (usedIds.has(id)) {
      id = `${r2PhotoSlug(slug).slice(0, 70)}-${n}`;
      n += 1;
    }
  }
  usedIds.add(id);

  const rendered = await renderVariants(bytes);
  const contentType: Record<R2Variant, string> = {
    raw: "image/jpeg",
    full: "image/webp",
    regular: "image/webp",
    small: "image/webp",
    thumb: "image/webp",
  };
  await Promise.all(
    (Object.keys(rendered.files) as R2Variant[]).map((variant) =>
      putObject(
        r2ObjectKey(id, hash, variant),
        rendered.files[variant],
        contentType[variant]
      )
    )
  );
  console.log(`   ✓ ${id} ${rendered.width}x${rendered.height}`);
  return {
    id,
    hash,
    created_at: previous?.created_at ?? createdAtFromBytes(bytes, fallbackDate),
    width: rendered.width,
    height: rendered.height,
    bytes: bytes.length,
    description: description ?? previous?.description ?? null,
    alt_description: previous?.alt_description ?? null,
    source,
    source_id: sourceId,
    exif: previous?.exif,
  };
}

function walkImages(dir: string): string[] {
  if (!statOrNull(dir)?.isDirectory()) return [];
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walkImages(path));
    else if (IMAGE_EXT.has(extname(entry.name))) found.push(path);
  }
  return found;
}

function extname(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot).toLowerCase();
}

function statOrNull(path: string) {
  try {
    return statSync(path);
  } catch {
    return null;
  }
}

async function cloudinaryInputs(): Promise<
  Array<{
    sourceId: string;
    slug: string;
    url: string;
    description?: string | null;
    createdAt?: string;
  }>
> {
  if (!process.env.CLOUDINARY_CLOUD_NAME) return [];
  const { getAllCloudinaryPhotos } = await import("../lib/cloudinary-provider");
  const photos = await getAllCloudinaryPhotos();
  return photos.flatMap((photo) => {
    const url = photo.links?.download || photo.urls.raw;
    const sourceId =
      photo.originalData && "public_id" in photo.originalData
        ? photo.originalData.public_id
        : photo.id;
    if (!url) return [];
    return [
      {
        sourceId,
        slug: sourceId,
        url,
        description: photo.description,
        createdAt: photo.created_at,
      },
    ];
  });
}

const manifest = readManifest();
const previousBySource = new Map(
  manifest.map((record) => [sourceKey(record), record])
);
const usedIds = new Set(manifest.map((record) => record.id));
const next: R2PhotoRecord[] = [];
const seen = new Set<string>();

const localDir = resolve(values.dir);
const localFiles = walkImages(localDir);
console.log(`Local folder ${localDir}: ${localFiles.length} image(s)`);

for (const file of localFiles) {
  const sourceId = relative(localDir, file);
  const key = `local:${sourceId}`;
  seen.add(key);
  const bytes = readFileSync(file);
  const record = await publishOne(
    bytes,
    "local",
    sourceId,
    sourceId.replace(/\.[^.]+$/, ""),
    previousBySource.get(key),
    usedIds,
    statSync(file).mtime
  );
  next.push(record);
}

const remote = await cloudinaryInputs();
console.log(`Cloudinary: ${remote.length} image(s)`);
for (const item of remote) {
  const key = `cloudinary:${item.sourceId}`;
  seen.add(key);
  const previous = previousBySource.get(key);
  console.log(`   ↓ ${item.sourceId}`);
  const response = await fetch(item.url);
  if (!response.ok) {
    console.error(`   ✗ download ${response.status} ${item.url}`);
    if (previous) next.push(previous);
    continue;
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const record = await publishOne(
    bytes,
    "cloudinary",
    item.sourceId,
    item.slug,
    previous,
    usedIds,
    item.createdAt ? new Date(item.createdAt) : new Date(),
    item.description
  );
  if (item.createdAt) record.created_at = item.createdAt;
  next.push(record);
}

for (const record of manifest) {
  if (!seen.has(sourceKey(record))) next.push(record);
}

next.sort((a, b) => b.created_at.localeCompare(a.created_at));
mkdirSync(join(R2_MANIFEST_PATH, ".."), { recursive: true });
writeFileSync(R2_MANIFEST_PATH, `${JSON.stringify(next, null, 2)}\n`);
console.log(`Wrote ${next.length} photos to ${R2_MANIFEST_PATH}`);
