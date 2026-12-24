/**
 * Palettes only. Images from https://www.anthropic.com/ are downloaded into a
 * temp directory, reduced to five hex colors, and discarded. They are not
 * redistributed and are never written under public/ or src/.
 *
 *   pnpm run pull:anthropic
 */
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const HOME = "https://www.anthropic.com/";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MIN_BYTES = 50 * 1024;

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function collectUrls(html) {
  const decoded = html
    .replaceAll("&amp;", "&")
    .replaceAll("\\u0026", "&")
    .replaceAll("\\/", "/");
  const found =
    decoded.match(/https:\/\/assets\.claude\.com\/[^\s"'<>\\]+/g) ?? [];
  const byId = new Map();
  for (const raw of found) {
    const clean = raw.replace(/\\+$/, "");
    let url;
    try {
      url = new URL(clean);
    } catch {
      continue;
    }
    if (!/\.(jpe?g|png|webp)$/i.test(url.pathname)) continue;
    if (/icon|favicon/i.test(url.pathname)) continue;
    const file = url.pathname.split("/").pop() ?? "";
    const id = file.replace(/\.(jpe?g|png|webp)$/i, "");
    if (!id || byId.has(id)) continue;
    byId.set(id, `${url.origin}${url.pathname}`);
  }
  return [...byId.entries()]
    .map(([id, sourceUrl]) => ({ id, sourceUrl }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

function luminance(r, g, b) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function chroma(r, g, b) {
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function channel(value) {
  return Math.round(Math.min(255, Math.max(0, value)));
}

function distance(a, b) {
  // Compare the hex we will actually write, not the pre-round average.
  return Math.hypot(
    channel(a[0]) - channel(b[0]),
    channel(a[1]) - channel(b[1]),
    channel(a[2]) - channel(b[2])
  );
}

function toHex(rgb) {
  return `#${rgb
    .map((channel) =>
      Math.round(Math.min(255, Math.max(0, channel)))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

async function paletteFrom(buffer) {
  const { data, info } = await sharp(buffer)
    .rotate()
    .resize(48, 48, { fit: "inside", withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const buckets = new Map();
  const channels = info.channels;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${r >> 4},${g >> 4},${b >> 4}`;
    const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    bucket.n += 1;
    buckets.set(key, bucket);
  }
  const toColor = (bucket) => {
    const rgb = [bucket.r / bucket.n, bucket.g / bucket.n, bucket.b / bucket.n];
    return {
      rgb,
      lum: luminance(rgb[0], rgb[1], rgb[2]),
      chroma: chroma(rgb[0], rgb[1], rgb[2]),
      n: bucket.n,
    };
  };
  // Two pixels in a bucket is enough to ignore a one-pixel JPEG speck.
  let colors = [...buckets.values()]
    .filter((bucket) => bucket.n >= 2)
    .map(toColor);
  if (colors.length === 0) colors = [...buckets.values()].map(toColor);
  colors.sort((a, b) => a.lum - b.lum || b.n - a.n);
  const darkest = colors[0];
  const lightest = colors[colors.length - 1];
  const picked = [darkest];
  if (lightest !== darkest) picked.push(lightest);
  // Area-weighted maximin. A large field beats a third near-duplicate cyan.
  const score = (color) => {
    const gap = Math.min(
      ...picked.map((kept) => distance(kept.rgb, color.rgb))
    );
    return gap * (0.4 + color.chroma / 255) * Math.log2(color.n + 1);
  };
  while (picked.length < 5) {
    let best = null;
    let bestScore = 0;
    for (const color of colors) {
      if (picked.includes(color)) continue;
      const value = score(color);
      if (value > bestScore) {
        best = color;
        bestScore = value;
      }
    }
    // Below this the next sample is the same ink counted twice.
    if (!best || bestScore < 24 * 0.4) break;
    picked.push(best);
  }
  while (picked.length < 5) picked.push(picked[picked.length - 1]);
  const mids = picked.filter((color) => color !== darkest && color !== lightest);
  const ordered = [darkest, ...mids, lightest].slice(0, 5);
  const hexes = [];
  for (const color of ordered) {
    const hex = toHex(color.rgb);
    if (!hexes.includes(hex)) hexes.push(hex);
  }
  while (hexes.length < 5) hexes.push(hexes[hexes.length - 1] ?? "#808080");
  return hexes.slice(0, 5);
}

async function mapPool(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      out[index] = await fn(items[index], index);
    }
  }
  const width = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: width }, () => worker()));
  return out;
}

async function main() {
  let html;
  try {
    const response = await fetch(HOME, {
      headers: { "user-agent": UA, accept: "text/html" },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) {
      fail(`anthropic fetch failed: ${response.status} ${HOME}`);
      return;
    }
    html = await response.text();
  } catch (error) {
    fail(`anthropic fetch failed: ${error instanceof Error ? error.message : error}`);
    return;
  }

  const targets = collectUrls(html);
  if (targets.length === 0) {
    fail("anthropic fetch returned no assets.claude.com images");
    return;
  }

  const dir = await mkdtemp(join(tmpdir(), "anthropic-palettes-"));
  let skippedSmall = 0;
  try {
    const items = (
      await mapPool(targets, 4, async (target) => {
        try {
          const response = await fetch(target.sourceUrl, {
            headers: { "user-agent": UA, accept: "image/*" },
            signal: AbortSignal.timeout(30000),
          });
          if (!response.ok) {
            console.error(`skip ${target.id}: ${response.status}`);
            return null;
          }
          const buffer = Buffer.from(await response.arrayBuffer());
          const file = join(dir, `${target.id}.img`);
          await writeFile(file, buffer);
          if (buffer.length < MIN_BYTES) {
            skippedSmall += 1;
            return null;
          }
          const palette = await paletteFrom(buffer);
          return { id: target.id, sourceUrl: target.sourceUrl, palette };
        } catch (error) {
          console.error(
            `skip ${target.id}: ${error instanceof Error ? error.message : error}`
          );
          return null;
        }
      })
    ).filter((item) => item !== null);

    if (items.length === 0) {
      fail("anthropic images produced no palettes");
      return;
    }

    const payload = {
      pulledFrom: HOME,
      pulledAt: new Date().toISOString(),
      items,
    };
    await writeFile(
      new URL("../src/data/anthropic.json", import.meta.url),
      `${JSON.stringify(payload, null, 2)}\n`
    );
    console.log(
      `anthropic palettes: ${items.length} (skipped ${skippedSmall} under 50KB)`
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

await main();
