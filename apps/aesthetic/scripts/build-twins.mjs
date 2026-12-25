/**
 * Picks a code twin for every collected image: a pattern family that suits
 * its character, drawn in a palette built from the image's own colors.
 *
 *   pnpm run build:twins
 *
 * The twins map (id -> drawing spec) is what the lightbox reproduces.
 * Random combinations of every family are built in the browser (src/lib/code-mix.ts).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { PATTERNS } from "../public/art/art-patterns.js";

const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

const patterns = read("../src/data/patterns.json").patterns;

/** Photos get landscape-ish fields; graphic images get pattern families. */
const PHOTO = ["horizon", "vista", "grain", "atelier"];
const GRAPHIC = [
  "tiling",
  "cells",
  "curve",
  "press",
  "collage",
  "growth",
  "atelier",
  "dial",
];

const hex = (value) =>
  [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
const toHex = (rgb) =>
  `#${rgb
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
const lum = (value) => {
  const [r, g, b] = hex(value);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
const mixHex = (a, b, t) => {
  const x = hex(a);
  const y = hex(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
const lighten = (value, t) => mixHex(value, "#ffffff", Math.min(1, t));
const darken = (value, t) => mixHex(value, "#000000", Math.min(1, t));
const dist = (a, b) => {
  const x = hex(a);
  const y = hex(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

/** Five colors sorted dark to light, placed in the fields each family expects. */
function paletteFor(family, colors) {
  const sorted = [...colors].sort((a, b) => lum(a) - lum(b));
  while (sorted.length < 5) sorted.unshift(sorted[0]);
  const [d0, m0, m1, m2, l0] = sorted;
  const ink = darken(d0, Math.max(0, lum(d0) - 0.24));
  const paper = lighten(l0, Math.max(0, 0.85 - lum(l0)));
  const accent = m1;
  const flat = [m0, m1, m2, l0];
  switch (family) {
    case "cells":
      return {
        tissue: [ink, d0, m0, m2, paper],
        wall: m2,
        stain: ink,
        spot: accent,
      };
    case "dial":
      return { left: paper, right: m2, ink, face: paper, accent };
    case "grain":
      return { back: paper, colors: [m0, m1, m2] };
    case "collage":
      return {
        flat: [m0, m1, m2, l0, d0],
        dark: ink,
        graph: paper,
        stone: m2,
        shell: paper,
        ink,
        accent,
      };
    default:
      return { paper, ink, accent, soft: m2, sea: m1, flat };
  }
}

function paletteColors(palette) {
  const out = [];
  const walk = (value) => {
    if (typeof value === "string" && value.startsWith("#")) out.push(value);
    else if (value && typeof value === "object")
      Object.values(value).forEach(walk);
  };
  walk(palette);
  return out;
}

function hash(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function spec(family, variant, seed, palette) {
  return { pattern: family, variant, seed, palette };
}

const twins = {};
const families = {};
let total = 0;
const rows = [];
for (const pattern of patterns) {
  const h = hash(pattern.id);
  const blueVariant = {
    "dear-subscribers-just-uploaded-these-blu-5c38a2": ["pool", 1],
    "dear-subscribers-just-uploaded-these-blu-9cdfc7": ["night", 0],
    "dear-subscribers-just-uploaded-these-blu-9d77a1": ["fold", 1],
    "dear-subscribers-just-uploaded-these-blu-65254f": ["arc", 0],
    "dear-subscribers-just-uploaded-these-blu-45bef3": ["dune", 0],
    "dear-subscribers-just-uploaded-these-blu-70bb18": ["ribbon", 0],
    "dear-subscribers-just-uploaded-these-blu-7da8ed": ["halo", 1],
  }[pattern.id];
  if (blueVariant) {
    const [variant, quiet] = blueVariant;
    twins[pattern.id] = spec("blue", variant, h % 100000, {
      back: "#1d4e9a",
      sky: "#123a8a",
      ground: "#2456b8",
      ...(quiet ? { quiet: 1 } : {}),
    });
    families.blue = (families.blue ?? 0) + 1;
    continue;
  }
  const pool = pattern.rating.pattern >= 50 ? GRAPHIC : PHOTO;
  const family = pool[h % pool.length];
  const entry = PATTERNS[family];
  const variants = Object.keys(entry.variants).filter(
    (name) => name !== "blue"
  );
  const variant = variants[(h >>> 8) % variants.length];
  const palette = paletteFor(family, pattern.palette);
  const twin = spec(family, variant, h % 100000, palette);
  twins[pattern.id] = twin;

  // Review: how far the drawn colors sit from the image's own palette.
  const drawn = paletteColors(palette);
  const d =
    pattern.palette.reduce(
      (sum, color) => sum + Math.min(...drawn.map((own) => dist(color, own))),
      0
    ) / pattern.palette.length;
  total += d;
  families[family] = (families[family] ?? 0) + 1;
  rows.push([d, pattern.id, family, variant]);
}

writeFileSync(
  new URL("../src/data/twins.json", import.meta.url),
  `${JSON.stringify(twins, null, 2)}\n`
);

rows.sort((a, b) => b[0] - a[0]);
console.log(`twins: ${patterns.length}`);
console.log(
  `families: ${Object.entries(families)
    .map(([name, count]) => `${name} ${count}`)
    .join(", ")}`
);
console.log(`mean palette distance ${(total / patterns.length).toFixed(1)}`);
console.log("worst matches:");
for (const [d, id, family, variant] of rows.slice(0, 6)) {
  console.log(`  ${d.toFixed(1)}  ${id}  -> ${family}/${variant}`);
}
