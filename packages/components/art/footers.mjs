/**
 * Footer patterns: museum textiles from aesthetic.duyet.net, redrawn as a
 * 480x130 grid of pixels that dissolves into the page at the top.
 */
export const COLS = 480;
export const ROWS = 130;
const FADE = 55; // rows that dissolve

/** `crop` is the left, top and right edge of the cut, as a share of the picture. */
export const FOOTERS = [
  { name: "daisy", source: "daisy-b6360e", crop: [0.02, 0.35, 0.93] },
  { name: "jasmine", source: "jasmine-9d1bb1", crop: [0.05, 0.3, 0.95] },
  {
    name: "fruit",
    source: "fruit-or-pomegranate-d29428",
    crop: [0.03, 0.2, 0.97],
  },
  { name: "iznik", source: "tile-panel-bb9a77", crop: [0.15, 0.3, 0.85] },
  { name: "cranes", source: "tile-a53d5d", crop: [0.145, 0.56, 0.86] },
];

/** 8x8 Bayer threshold for a cell, between 0 and 1. */
const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];
const threshold = (x, y) => (BAYER[y % 8][x % 8] + 0.5) / 64;

/** Cuts, pixelates and dissolves one picture. Returns a palette PNG. */
export async function footer(sharp, file, [left, top, right]) {
  const { width, height } = await sharp(file).metadata();
  const w = Math.floor((right - left) * width);
  const px = await sharp(file)
    .extract({
      left: Math.floor(left * width),
      top: Math.floor(top * height),
      width: w,
      height: Math.floor((w * ROWS) / COLS),
    })
    .resize(COLS, ROWS, { fit: "fill" })
    .ensureAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer();
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const i = (y * COLS + x) * 4;
      const t = threshold(x, y);
      if ((y / FADE) ** 1.3 < t) {
        px.fill(0, i, i + 4);
        continue;
      }
      for (let ch = i; ch < i + 3; ch++) {
        px[ch] = Math.max(0, Math.min(255, px[ch] + (t - 0.5) * 26));
      }
    }
  }
  return sharp(px, { raw: { channels: 4, width: COLS, height: ROWS } })
    .png({ palette: true })
    .toBuffer();
}
