#!/usr/bin/env tsx
/**
 * Aesthetic collection pipeline.
 *
 *   pnpm --filter aesthetic pipeline collect   # pull from all sources
 *   pnpm --filter aesthetic pipeline hunt      # rotate queries, find new images
 *   pnpm --filter aesthetic pipeline rate      # score + write src/data/patterns.json
 *   pnpm --filter aesthetic pipeline submit <url>
 *   pnpm --filter aesthetic pipeline status
 *
 * Collected originals are stored as WebP in public/p/, the catalog in
 * pipeline/items.json and the query cursor in pipeline/state.json. Everything
 * is committed, so a deploy never depends on the network.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import type { Metadata } from "sharp";
import type {
  Pattern,
  PatternSourceInfo,
  PatternsFile,
} from "../src/lib/patterns";
import { rateImage, type ImageRating } from "./rate";
import { SEARCHERS, type Candidate, type SourceKind } from "./sources";
import { fetchXMedia } from "./x";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(appDir, "public", "p");
const itemsPath = join(appDir, "pipeline", "items.json");
const statePath = join(appDir, "pipeline", "state.json");
const sourcesPath = join(appDir, "src", "data", "sources.json");
const patternsPath = join(appDir, "src", "data", "patterns.json");

const USER_AGENT = "duyet-aesthetic/0.1 (+https://aesthetic.duyet.net)";

interface CatalogItem {
  id: string;
  title: string;
  image: string;
  thumb: string;
  width: number;
  height: number;
  source: PatternSourceInfo;
  sourceUrl: string;
  hash: string;
  /** 64-bit difference hash, used to spot the same artwork re-encoded. */
  phash?: string;
  collectedAt: string;
  rating?: ImageRating;
}

interface Catalog {
  items: CatalogItem[];
}

interface SourcesFile {
  xPosts: { url: string; account: string }[];
  accounts: string[];
  queries: string[];
  images: { url: string; title?: string }[];
}

interface PipelineState {
  queryCursor: number;
}

function readJson<T>(path: string, fallback: T): T {
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, "utf-8")) as T;
}

function writeJson(path: string, value: unknown) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function sha(value: Buffer | string, length = 8): string {
  return createHash("sha256").update(value).digest("hex").slice(0, length);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 64-bit difference hash: robust to resizing and re-encoding. */
async function perceptualHash(input: Buffer): Promise<string> {
  const { data } = await sharp(input)
    .resize(9, 8, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let bits = "";
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      bits += data[y * 9 + x] < data[y * 9 + x + 1] ? "1" : "0";
    }
  }
  return BigInt(`0b${bits}`).toString(16).padStart(16, "0");
}

function hammingDistance(a: string, b: string): number {
  let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let count = 0;
  while (x) {
    count += Number(x & 1n);
    x >>= 1n;
  }
  return count;
}

function positiveInt(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "image/*" },
    redirect: "follow",
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new Error(`not an image (${type})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 25 * 1024 * 1024) throw new Error("image over 25 MB");
  return buf;
}

/** Download, dedupe, resize and store one candidate. */
async function ingest(
  candidate: Candidate,
  catalog: Catalog,
  counters: { added: number; skipped: number; failed: number }
): Promise<void> {
  const normalized = candidate.pageUrl.replace(/[?#].*$/, "");
  if (
    catalog.items.some((i) => i.sourceUrl.replace(/[?#].*$/, "") === normalized)
  ) {
    counters.skipped++;
    return;
  }

  let original: Buffer;
  try {
    original = await download(candidate.imageUrl);
  } catch (error) {
    console.warn(`  ! download failed: ${(error as Error).message}`);
    counters.failed++;
    return;
  }

  const hash = sha(original, 16);
  if (catalog.items.some((i) => i.hash === hash)) {
    counters.skipped++;
    return;
  }

  let meta: Metadata;
  try {
    meta = await sharp(original).metadata();
  } catch {
    counters.failed++;
    return;
  }
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  if (Math.min(width, height) < 500) {
    counters.skipped++;
    return;
  }

  const id = `${slug(candidate.title) || "pattern"}-${sha(candidate.pageUrl, 6)}`;

  let phash: string;
  let full: { data: Buffer; info: { width: number; height: number } };
  let thumb: Buffer;
  try {
    phash = await perceptualHash(original);
    if (
      catalog.items.some((i) => i.phash && hammingDistance(i.phash, phash) <= 6)
    ) {
      counters.skipped++;
      return;
    }
    full = await sharp(original)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
    thumb = await sharp(original)
      .rotate()
      .resize({ width: 480, withoutEnlargement: true })
      .webp({ quality: 68 })
      .toBuffer();
  } catch (error) {
    console.warn(`  ! processing failed: ${(error as Error).message}`);
    counters.failed++;
    return;
  }

  mkdirSync(publicDir, { recursive: true });
  writeFileSync(join(publicDir, `${id}.webp`), full.data);
  writeFileSync(join(publicDir, `${id}-thumb.webp`), thumb);

  catalog.items.push({
    id,
    title: candidate.title,
    image: `/p/${id}.webp`,
    thumb: `/p/${id}-thumb.webp`,
    width: full.info.width,
    height: full.info.height,
    source: candidate.source,
    sourceUrl: candidate.pageUrl,
    hash,
    phash,
    collectedAt: new Date().toISOString(),
  });
  // Persist after each item so an interrupted run never orphans files.
  writeJson(itemsPath, catalog);
  counters.added++;
  console.log(`  + ${candidate.title.slice(0, 60)} [${candidate.source.kind}]`);
  await sleep(250);
}

function parseFlags(args: string[]): Record<string, string> {
  const flags: Record<string, string> = {};
  for (const arg of args) {
    const match = /^--([^=]+)=(.*)$/.exec(arg);
    if (match) flags[match[1]] = match[2];
  }
  return flags;
}

async function collect(flags: Record<string, string>, hunt: boolean) {
  const catalog = readJson<Catalog>(itemsPath, { items: [] });
  const sources = readJson<SourcesFile>(sourcesPath, {
    xPosts: [],
    accounts: [],
    queries: [],
    images: [],
  });
  const state = readJson<PipelineState>(statePath, { queryCursor: 0 });

  const perQuery = positiveInt(flags["per-query"], hunt ? 3 : 5);
  const maxImages = positiveInt(flags["max-images"], 30);
  const kinds = (
    flags.source
      ? flags.source.split(",")
      : // Wikimedia is opt-in only (owner, 2026-12-21: ignore it).
        ["openverse", "met"]
  ) as SourceKind[];
  const explicitQueries = flags.queries?.split(",").filter(Boolean);
  const queries = explicitQueries ?? sources.queries;

  const counters = { added: 0, skipped: 0, failed: 0 };

  // Links contributed through the site, MCP or `submit` are ingested first.
  if (!explicitQueries) {
    for (const entry of sources.images) {
      if (counters.added >= maxImages) break;
      if (!/\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i.test(entry.url)) continue;
      await ingest(
        {
          title:
            entry.title ??
            decodeURIComponent(
              entry.url.split("/").pop() ?? "submission"
            ).replace(/\.[a-z0-9]+$/i, ""),
          imageUrl: entry.url,
          pageUrl: entry.url,
          source: {
            kind: "submission",
            name: "Community submission",
            url: entry.url,
          },
          query: "submission",
        },
        catalog,
        counters
      );
    }
  }

  let processed = 0;
  for (let q = 0; q < queries.length && counters.added < maxImages; q++) {
    // Hunt rotates through the query list across runs; collect walks it all.
    const index = hunt ? (state.queryCursor + q) % queries.length : q;
    const query = queries[index];
    processed++;
    for (const kind of kinds) {
      if (counters.added >= maxImages) break;
      console.log(`\n[${kind}] "${query}"`);
      let candidates: Candidate[] = [];
      try {
        candidates = await SEARCHERS[kind](query, perQuery);
      } catch (error) {
        console.warn(`  ! search failed: ${(error as Error).message}`);
        continue;
      }
      for (const candidate of candidates) {
        if (counters.added >= maxImages) break;
        await ingest(candidate, catalog, counters);
      }
    }
  }

  if (hunt) {
    state.queryCursor =
      (state.queryCursor + Math.max(1, processed)) %
      Math.max(1, queries.length);
    writeJson(statePath, state);
  }
  writeJson(itemsPath, catalog);
  console.log(
    `\nAdded ${counters.added}, skipped ${counters.skipped}, failed ${counters.failed}. Catalog: ${catalog.items.length}.`
  );
}

async function collectX(flags: Record<string, string>) {
  const catalog = readJson<Catalog>(itemsPath, { items: [] });
  const sources = readJson<SourcesFile>(sourcesPath, {
    xPosts: [],
    accounts: [],
    queries: [],
    images: [],
  });
  const maxImages = positiveInt(flags["max-images"], 200);
  const counters = { added: 0, skipped: 0, failed: 0 };

  for (const post of sources.xPosts) {
    if (counters.added >= maxImages) break;
    console.log(`\n[x] ${post.url}`);
    let candidates: Candidate[] = [];
    try {
      candidates = await fetchXMedia(post.url);
    } catch (error) {
      console.warn(`  ! fetch failed: ${(error as Error).message}`);
      counters.failed++;
      continue;
    }
    for (const candidate of candidates) {
      if (counters.added >= maxImages) break;
      await ingest(candidate, catalog, counters);
    }
  }

  writeJson(itemsPath, catalog);
  console.log(
    `\nAdded ${counters.added}, skipped ${counters.skipped}, failed ${counters.failed}. Catalog: ${catalog.items.length}.`
  );
}

async function rate() {
  const catalog = readJson<Catalog>(itemsPath, { items: [] });
  if (catalog.items.length === 0) {
    console.log("Nothing collected yet. Run `pipeline collect` first.");
    return;
  }

  let rated = 0;
  for (const item of catalog.items) {
    const imageFile = join(appDir, "public", item.image.replace(/^\//, ""));
    const thumbFile = join(appDir, "public", item.thumb.replace(/^\//, ""));
    if (!existsSync(imageFile) || !existsSync(thumbFile)) {
      console.warn(`  ! missing file for ${item.id}`);
      continue;
    }
    if (!item.phash) {
      item.phash = await perceptualHash(readFileSync(thumbFile));
    }
    if (item.rating) continue;
    const rating = await rateImage(readFileSync(imageFile), {
      width: item.width,
      height: item.height,
      title: item.title,
    });
    item.rating = rating;
    rated++;
    console.log(
      `  ~ ${rating.score.toString().padStart(3)} ${item.title.slice(0, 60)}`
    );
  }

  writeJson(itemsPath, catalog);

  const patterns: Pattern[] = catalog.items
    .filter((i): i is CatalogItem & { rating: ImageRating } =>
      Boolean(i.rating)
    )
    .map((i) => ({
      id: i.id,
      title: i.title,
      image: i.image,
      thumb: i.thumb,
      width: i.width,
      height: i.height,
      palette: i.rating.palette,
      tags: [...new Set([...i.rating.tags, i.source.kind])],
      source: i.source,
      rating: {
        score: i.rating.score,
        resolution: i.rating.resolution,
        sharpness: i.rating.sharpness,
        color: i.rating.color,
        vintage: i.rating.vintage,
        pattern: i.rating.pattern,
      },
      collectedAt: i.collectedAt,
    }))
    .sort((a, b) => b.rating.score - a.rating.score);

  const file: PatternsFile = {
    generatedAt: new Date().toISOString(),
    patterns,
  };
  writeJson(patternsPath, file);
  // Same catalog at a public URL so agents and the MCP server can read it.
  writeJson(join(appDir, "public", "data", "patterns.json"), file);
  console.log(
    `\nRated ${rated} new item(s). Wrote ${patterns.length} pattern(s) to src/data/patterns.json.`
  );
}

async function submit(args: string[]) {
  const url = args.find((a) => a.startsWith("http"));
  if (!url) {
    console.error("Usage: pipeline submit <url>");
    process.exit(1);
  }
  const sources = readJson<SourcesFile>(sourcesPath, {
    xPosts: [],
    accounts: [],
    queries: [],
    images: [],
  });

  const xMatch =
    /^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/.exec(
      url
    );
  if (xMatch) {
    const [, account, statusId] = xMatch;
    // Strip t.co tracking params so dedupe and metadata stay canonical.
    const canonical = `https://x.com/${account}/status/${statusId}`;
    if (!sources.xPosts.some((p) => p.url === canonical)) {
      sources.xPosts.push({ url: canonical, account });
    }
    if (!sources.accounts.includes(account)) sources.accounts.push(account);
    writeJson(sourcesPath, sources);
    console.log(
      `Saved X post from @${account}. Run \`pipeline x\` to collect its media.`
    );
    return;
  }

  if (/\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i.test(url)) {
    const catalog = readJson<Catalog>(itemsPath, { items: [] });
    const counters = { added: 0, skipped: 0, failed: 0 };
    await ingest(
      {
        title: decodeURIComponent(url.split("/").pop() ?? "submission").replace(
          /\.[a-z0-9]+$/i,
          ""
        ),
        imageUrl: url,
        pageUrl: url,
        source: {
          kind: "submission",
          name: "Community submission",
          url,
        },
        query: "submission",
      },
      catalog,
      counters
    );
    writeJson(itemsPath, catalog);
    console.log(`Added ${counters.added}. Run \`pipeline rate\` to score it.`);
    return;
  }

  sources.images.push({ url });
  writeJson(sourcesPath, sources);
  console.log(
    "Saved link in src/data/sources.json. `pipeline collect` ingests image links; page links await review."
  );
}

function drop(ids: string[]) {
  const catalog = readJson<Catalog>(itemsPath, { items: [] });
  const wanted = new Set(ids);
  const dropped = catalog.items.filter((i) => wanted.has(i.id));
  if (dropped.length === 0) {
    console.log("No matching ids. Run `pipeline status` or check items.json.");
    return;
  }
  for (const item of dropped) {
    for (const path of [item.image, item.thumb]) {
      const file = join(appDir, "public", path.replace(/^\//, ""));
      if (existsSync(file)) rmSync(file);
    }
  }
  catalog.items = catalog.items.filter((i) => !wanted.has(i.id));
  writeJson(itemsPath, catalog);
  console.log(`Dropped ${dropped.length} item(s):`);
  for (const item of dropped) console.log(`  - ${item.id} (${item.title})`);
  console.log("Run `pipeline rate` to rebuild patterns.json.");
}

function status() {
  const catalog = readJson<Catalog>(itemsPath, { items: [] });
  const rated = catalog.items.filter((i) => i.rating).length;
  const sources = readJson<SourcesFile>(sourcesPath, {
    xPosts: [],
    accounts: [],
    queries: [],
    images: [],
  });
  console.log(`Images: ${catalog.items.length} (${rated} rated)`);
  console.log(
    `Seeds: ${sources.xPosts.length} X posts, ${sources.accounts.length} accounts, ${sources.images.length} links`
  );
  console.log(`Queries: ${sources.queries.length}`);
}

async function main() {
  const [command = "status", ...rest] = process.argv.slice(2);
  const flags = parseFlags(rest);
  switch (command) {
    case "collect":
      await collect(flags, false);
      break;
    case "hunt":
      await collect(flags, true);
      break;
    case "rate":
      await rate();
      break;
    case "x":
      await collectX(flags);
      break;
    case "submit":
      await submit(rest);
      break;
    case "drop":
      drop(rest.filter((a) => !a.startsWith("--")));
      break;
    case "status":
      status();
      break;
    default:
      console.error(`Unknown command: ${command}`);
      process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
