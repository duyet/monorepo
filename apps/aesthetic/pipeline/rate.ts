/**
 * Sharp-based aesthetic rating.
 *
 * Scores an image 0–100 from five measurable axes instead of a taste model:
 * resolution, sharpness (edge energy), colorfulness, vintage palette and
 * pattern repetition. The palette and tags are derived from the same pixels.
 */
import sharp from "sharp";

export interface ImageRating {
  score: number;
  resolution: number;
  sharpness: number;
  color: number;
  vintage: number;
  pattern: number;
  palette: string[];
  tags: string[];
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb: [number, number, number];
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return `#${rgb
    .map((v) =>
      Math.round((v + m) * 255)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

function extractPalette(data: Buffer, channels: number): string[] {
  const buckets = new Map<
    string,
    { n: number; r: number; g: number; b: number }
  >();
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    // A single-channel source has no neighbours to read; mirror it.
    const g = channels >= 3 ? data[i + 1] : r;
    const b = channels >= 3 ? data[i + 2] : r;
    const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
    const entry = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    entry.n += 1;
    entry.r += r;
    entry.g += g;
    entry.b += b;
    buckets.set(key, entry);
  }
  const total = data.length / channels;
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, 6)
    .filter((e) => e.n / total > 0.02)
    .slice(0, 5)
    .map((e) => {
      const [h, s, l] = rgbToHsl(
        Math.round(e.r / e.n),
        Math.round(e.g / e.n),
        Math.round(e.b / e.n)
      );
      return hslToHex(h, s, l);
    });
}

function tagFromPalette(palette: string[]): string[] {
  const hueNames = new Map<string, number>();
  for (const hex of palette) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const [h, s, l] = rgbToHsl(r, g, b);
    if (s < 0.12) continue;
    let name = "neutral";
    if (h < 20 || h >= 330) name = "rose";
    else if (h < 50) name = "ochre";
    else if (h < 90) name = "sage";
    else if (h < 160) name = "emerald";
    else if (h < 220) name = "teal";
    else if (h < 270) name = "indigo";
    else if (h < 330) name = "plum";
    if (l > 0.92 || l < 0.08) continue;
    hueNames.set(name, (hueNames.get(name) ?? 0) + s);
  }
  return [...hueNames.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([name]) => name);
}

const TITLE_VOCAB = [
  "floral",
  "geometric",
  "damask",
  "paisley",
  "marble",
  "tile",
  "wallpaper",
  "textile",
  "embroidery",
  "botanical",
  "nouveau",
  "chinoiserie",
  "folk",
  "ikat",
  "toile",
  "carpet",
  "kimono",
  "ornament",
  "print",
  "block",
];

function tagsFromTitle(title: string): string[] {
  const lower = title.toLowerCase();
  return TITLE_VOCAB.filter((word) => lower.includes(word)).slice(0, 3);
}

export async function rateImage(
  input: Buffer,
  meta: { width: number; height: number; title?: string }
): Promise<ImageRating> {
  const { data: gray, info } = await sharp(input)
    .resize(128, 128, { fit: "inside" })
    .removeAlpha()
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const px = (x: number, y: number) => gray[y * w + x] ?? 0;

  // Sharpness: mean absolute Laplacian.
  let laplace = 0;
  let laplaceN = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const v =
        4 * px(x, y) -
        px(x - 1, y) -
        px(x + 1, y) -
        px(x, y - 1) -
        px(x, y + 1);
      laplace += Math.abs(v);
      laplaceN++;
    }
  }
  const sharpness = clamp01(laplace / Math.max(1, laplaceN) / 24);

  // Pattern: strongest normalized autocorrelation at repeating offsets.
  const mean = gray.reduce((sum, v) => sum + v, 0) / gray.length;
  let variance = 0;
  for (const v of gray) variance += (v - mean) ** 2;
  variance = Math.max(1, variance / gray.length);
  let bestCorr = 0;
  for (const offset of [4, 8, 12, 16, 24, 32, 48]) {
    let corr = 0;
    let n = 0;
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w - offset; x += 2) {
        corr += (px(x, y) - mean) * (px(x + offset, y) - mean);
        n++;
      }
    }
    for (let y = 0; y < h - offset; y += 2) {
      for (let x = 0; x < w; x += 2) {
        corr += (px(x, y) - mean) * (px(x, y + offset) - mean);
        n++;
      }
    }
    bestCorr = Math.max(bestCorr, corr / Math.max(1, n) / variance);
  }
  const pattern = clamp01(bestCorr);

  const { data: rgb, info: rgbInfo } = await sharp(input)
    .resize(64, 64, { fit: "inside" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const channels = rgbInfo.channels;
  let rg = 0;
  let yb = 0;
  let rg2 = 0;
  let yb2 = 0;
  let warm = 0;
  let satSum = 0;
  let paper = 0;
  let n = 0;
  for (let i = 0; i < rgb.length; i += channels) {
    const r = rgb[i];
    // Grayscale sources arrive as one channel; mirror it instead of reading
    // undefined neighbours (that used to produce NaN ratings).
    const g = channels >= 3 ? rgb[i + 1] : r;
    const b = channels >= 3 ? rgb[i + 2] : r;
    rg += r - g;
    yb += (r + g) / 2 - b;
    rg2 += (r - g) ** 2;
    yb2 += ((r + g) / 2 - b) ** 2;
    const [hue, s, l] = rgbToHsl(r, g, b);
    if (hue >= 15 && hue <= 70) warm += s;
    satSum += s;
    if (s < 0.25 && l > 0.55) paper += 1;
    n++;
  }
  const count = Math.max(1, n);
  const meanRg = rg / count;
  const meanYb = yb / count;
  const stdRg = Math.sqrt(Math.max(0, rg2 / count - meanRg ** 2));
  const stdYb = Math.sqrt(Math.max(0, yb2 / count - meanYb ** 2));
  const std = Math.sqrt(stdRg ** 2 + stdYb ** 2);
  // Hasler-Susstrunk colorfulness: spread plus 0.3x the mean chroma offset.
  // The mean must use chroma (rg, yb); folding in luminance made white and
  // other achromatic images score as maximally colorful.
  const meanOffset = Math.sqrt(meanRg ** 2 + meanYb ** 2);
  const colorfulness = clamp01((std + 0.3 * meanOffset) / 90);
  const warmShare = clamp01(warm / Math.max(1, n * 0.5));
  const paperShare = clamp01(paper / Math.max(1, n));
  const satMedian = satSum / Math.max(1, n);
  const mutedBonus = clamp01(1 - Math.abs(satMedian - 0.35) / 0.5);
  const vintage = clamp01(
    0.4 * warmShare + 0.3 * paperShare + 0.3 * mutedBonus
  );

  const minSide = Math.min(meta.width, meta.height);
  const resolution = clamp01(minSide / 1200);

  const palette = extractPalette(rgb, channels);
  const tags = [
    ...new Set([
      ...tagsFromTitle(meta.title ?? ""),
      ...tagFromPalette(palette),
    ]),
  ];

  const rawScore = Math.round(
    100 *
      (0.18 * resolution +
        0.2 * sharpness +
        0.2 * colorfulness +
        0.27 * vintage +
        0.15 * pattern)
  );
  const score = Number.isFinite(rawScore)
    ? Math.min(100, Math.max(0, rawScore))
    : 0;

  const pct = (v: number) =>
    Number.isFinite(v) ? Math.round(clamp01(v) * 100) : 0;
  return {
    score,
    resolution: pct(resolution),
    sharpness: pct(sharpness),
    color: pct(colorfulness),
    vintage: pct(vintage),
    pattern: pct(pattern),
    palette,
    tags,
  };
}
