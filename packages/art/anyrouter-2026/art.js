/**
 * The cover of the "AnyRouter 2026" post, painted pixel by pixel in a page that
 * `generate.ts` opens. No letters or digits: the blog sets the title over it.
 *
 * Nine ribbons are the nine months from April to December, top to bottom. Each
 * is as wide as the root of the number of models added that month, so the year
 * grows from the thin ones to the wide ones. They are routes: they come in from
 * the left, pass around the open paper, meet in one narrow gateway and leave
 * together. A ribbon ruled with lines has one line for each model.
 *
 * The AnyRouter mark is in the engraved lines above the gateway: inside it the
 * lines step aside by half a gap.
 */
import { create } from "@duyet/art-engine";
import {
  alpha,
  disc,
  mix,
  noise,
  rgb,
  rng,
  smooth,
} from "@duyet/art-engine/src/core.js";

const W = 1200;
const H = 630;

const C = {
  paper: "#f1eadc",
  ivory: "#f8f3e7",
  sand: "#e6d3b0",
  ink: "#262420",
  clay: "#cb6a47",
  rust: "#8f3a24",
  blush: "#e8bfa5",
  ochre: "#d8a043",
  sage: "#8a9f80",
  moss: "#3f5a4c",
  mist: "#bccfc5",
  sky: "#8fb0bf",
};

const palette = (paper, accent, soft, sea, flat) => ({
  paper,
  ink: C.ink,
  accent,
  soft,
  sea,
  flat,
});
const WARM = palette(C.sand, C.clay, C.ochre, C.sage, [
  C.clay,
  C.ochre,
  C.blush,
  C.sand,
  C.clay,
]);
const COOL = palette(C.ivory, C.ochre, C.mist, C.moss, [
  C.sage,
  C.mist,
  C.moss,
  C.sand,
  C.ochre,
]);
const MIXED = palette(C.ivory, C.clay, C.ochre, C.sky, [
  C.clay,
  C.ochre,
  C.sage,
  C.mist,
  C.blush,
]);

/** Models added per month, as the post says, and what the ribbon is made of. */
const MONTHS = [
  { models: 31, ground: C.sage, line: C.moss },
  { models: 33, pattern: ["tiling", "starwork"], palette: WARM, seed: 3 },
  { models: 27, ground: C.ink, line: C.sand },
  { models: 34, pattern: ["tiling", "penrose"], palette: COOL, seed: 4 },
  { models: 22, ground: C.clay, line: C.rust },
  { models: 45, pattern: ["field", "ripples"], palette: COOL, seed: 5 },
  { models: 116, ground: C.ochre, line: C.rust },
  { models: 156, pattern: ["tiling", "truchet"], palette: MIXED, seed: 3 },
  { models: 69, ground: C.moss, line: C.mist },
];
/** The first ribbon that passes below the open paper. */
const LOWER = 6;

const canvasOf = (width, height) =>
  Object.assign(document.createElement("canvas"), { width, height });

// ── The course of the ribbons ───────────────────────────────────────────────

const widths = MONTHS.map(({ models }) => Math.sqrt(models));
/** Edges of a group of ribbons, from 0 to 1 across the group. */
const shares = (list) => {
  const total = list.reduce((a, b) => a + b, 0);
  const edges = [0];
  for (const width of list) edges.push(edges[edges.length - 1] + width / total);
  return edges;
};
const upper = shares(widths.slice(0, LOWER));
const lower = shares(widths.slice(LOWER));
const whole = shares(widths);

const sway = noise(4);
const drift = noise(9);
/** Like `smooth`, but the bend starts softly too, so the patterns never kink. */
const ease = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t ** 3 * (t * (t * 6 - 15) + 10);
};

/** Height of edge `e` (0 above, 1 below) of ribbon `i` at `x`. */
function edge(i, e, x) {
  const below = i >= LOWER;
  const t = x / W;
  const share = below ? lower[i - LOWER + e] : upper[i + e];
  const enter = below ? 395 + share * 330 : -150 + share * 405;
  const pass = below ? 500 + share * 195 : -110 + share * 220;
  const gate = 262 + whole[i + e] * 84;
  const leave = 190 + whole[i + e] * 330;
  const into = ease(-0.1, 0.4, t);
  const meet = ease(0.64, 0.885, t);
  const part = ease(0.86, 1.09, t);
  let y = enter + (pass - enter) * into;
  y +=
    (sway(x * 0.0032, share * 1.1 + (below ? 7 : 0)) * 30 +
      drift(x * 0.0021, 3) * 26) *
    (1 - meet);
  y += (gate - y) * meet;
  return y + (leave - y) * part;
}

// ── Patterns, in sizes that halve ───────────────────────────────────────────

const TEXTURE = { w: 3400, h: 200 };

/** A few truchet tiles are always caught in the middle of a turn: finish it. */
function settle(ctx) {
  const rotate = ctx.rotate.bind(ctx);
  const drawImage = ctx.drawImage.bind(ctx);
  const quarter = Math.PI / 2;
  let side = 0; // the tiles at rest come first, at full size
  ctx.rotate = (angle) => rotate(Math.round(angle / quarter) * quarter);
  ctx.drawImage = (tile, _x, _y, width) => {
    side = Math.max(side, width * 1.006);
    drawImage(tile, -side / 2, -side / 2, side, side);
  };
}

function texture({ pattern: [pattern, variant], palette, seed, models }) {
  const zoom = models > 100 ? 1.25 : 1;
  const scale = 4;
  let canvas = canvasOf(TEXTURE.w * scale, TEXTURE.h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale * zoom, scale * zoom);
  const art = create({
    pattern,
    variant,
    palette,
    seed,
    grain: 0,
    w: TEXTURE.w / zoom,
    h: TEXTURE.h / zoom,
  });
  if (variant === "truchet") settle(ctx);
  art.frame(ctx, art.still);
  const sizes = [];
  for (;;) {
    const { width: w, height: h } = canvas;
    const { data } = canvas.getContext("2d").getImageData(0, 0, w, h);
    sizes.push({ w, h, data });
    if (h <= 12) return sizes;
    const half = canvasOf(w >> 1, h >> 1);
    half.getContext("2d").drawImage(canvas, 0, 0, w >> 1, h >> 1);
    canvas = half;
  }
}

/** Colour of a texture at `u`, `v` (heights of the ribbon), `px` pixels tall. */
function sample(sizes, u, v, px, out) {
  let level = 0;
  while (level < sizes.length - 1 && sizes[level + 1].h >= px) level++;
  const { w, h, data } = sizes[level];
  // Mirrored at each end, so it never breaks.
  const across = (u * h) % (2 * w);
  const x = Math.min(w - 1, Math.floor(across < w ? across : 2 * w - across));
  const y = Math.min(h - 1, Math.max(0, Math.floor(v * h)));
  const o = (y * w + x) * 4;
  out[0] = data[o];
  out[1] = data[o + 1];
  out[2] = data[o + 2];
}

// ── The mark ────────────────────────────────────────────────────────────────

/** Where the mark is hidden. */
const MARK = { x: 985, y: 28, size: 165 };
function markMask(svg, k) {
  const canvas = canvasOf(W * k, H * k);
  const ctx = canvas.getContext("2d");
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const [vx, vy, vw] = doc.documentElement
    .getAttribute("viewBox")
    .split(" ")
    .map(Number);
  const s = (MARK.size / vw) * k;
  // The group in the file has translate(0,1254) scale(0.1,-0.1).
  ctx.setTransform(
    s * 0.1,
    0,
    0,
    -s * 0.1,
    MARK.x * k - vx * s,
    MARK.y * k + (1254 - vy) * s
  );
  for (const path of doc.querySelectorAll("path"))
    ctx.fill(new Path2D(path.getAttribute("d")));
  return ctx.getImageData(0, 0, W * k, H * k).data;
}

// ── Painting ────────────────────────────────────────────────────────────────

/** Ink from 0 to 1 of a line grating at phase `p`; grey where lines are finer than a sample. */
const ruled = (p, duty, perSample) => {
  const d = Math.abs(p - Math.floor(p) - 0.5) * 2;
  const line = smooth(1 - duty - perSample, 1 - duty + perSample, d);
  return line + (duty - line) * smooth(0.3, 0.7, perSample);
};

/**
 * Flecks of ink and of bare paper, gathered in clouds. The engine's film grain
 * touches every pixel, which makes the file twice as heavy.
 */
function grain(ctx) {
  const random = rng(26);
  const cloud = noise(12);
  for (let n = 0; n < 26000; n++) {
    const x = random() * W;
    const y = random() * H;
    if (random() > 0.5 + 0.7 * cloud(x * 0.006, y * 0.006)) continue;
    const dark = random() < 0.5;
    const size = 0.3 + 0.4 * random() ** 3;
    disc(ctx, x, y, size, dark ? alpha(C.rust, 0.35) : alpha(C.ivory, 0.6));
  }
}

export function paint({ svg, scale }) {
  const k = scale * 2; // two samples per pixel each way
  const w = W * k;
  const h = H * k;
  const big = canvasOf(w, h);
  const ctx = big.getContext("2d");
  const image = ctx.createImageData(w, h);
  const { data } = image;
  const mark = markMask(svg, k);

  // A pattern leans with its ribbon, so it reads a little past both sides.
  const side = 80 * k;
  const reach = w + 2 * side;
  const ribbons = MONTHS.map((month, i) => {
    const top = new Float32Array(reach);
    const bottom = new Float32Array(reach);
    const slope = new Float32Array(reach);
    const along = new Float32Array(reach);
    for (let a = 0; a < reach; a++) {
      const x = (a - side) / k;
      top[a] = edge(i, 0, x);
      bottom[a] = edge(i, 1, x);
      slope[a] =
        (edge(i, 0, x + 1) - top[a] + edge(i, 1, x + 1) - bottom[a]) / 2;
      const lean = Math.hypot(1, slope[a]);
      const width = (bottom[a] - top[a]) / lean;
      along[a] = (a ? along[a - 1] : 0) + lean / k / width;
    }
    return {
      ...month,
      top,
      bottom,
      slope,
      along,
      sizes: month.pattern && texture(month),
      ground: month.ground && rgb(month.ground),
      line: month.line && rgb(month.line),
    };
  });

  const paper = rgb(C.paper);
  const ivory = rgb(C.ivory);
  const ink = rgb(C.ink);
  const engraved = rgb(mix(C.clay, C.ink, 0.5));
  const tone = noise(21);
  const c = [0, 0, 0];
  const blend = (to, t) => {
    for (let n = 0; n < 3; n++) c[n] += (to[n] - c[n]) * t;
  };

  for (let a = side; a < side + w; a++) {
    const x = (a - side) / k;
    for (let b = 0; b < h; b++) {
      const y = b / k;
      const o = (b * w + a - side) * 4;
      const ribbon = ribbons.find((r) => y >= r.top[a] && y < r.bottom[a]);
      if (ribbon) {
        const { top, bottom, slope, along, sizes, models } = ribbon;
        const tall = bottom[a] - top[a];
        const v = (y - top[a]) / tall;
        const lean = Math.hypot(1, slope[a]);
        const width = tall / lean;
        const foot = Math.min(
          reach - 1,
          Math.max(
            0,
            Math.round(a + (((v - 0.5) * tall * slope[a]) / lean ** 2) * k)
          )
        );
        const u = along[foot];
        if (sizes) sample(sizes, u, v, width * k, c);
        else {
          c[0] = ribbon.ground[0];
          c[1] = ribbon.ground[1];
          c[2] = ribbon.ground[2];
          // The burin presses harder toward one side, as on a rounded form.
          const swell =
            0.2 +
            0.36 *
              smooth(0.25, 1, v + 0.3 * tone(x * 0.006, ribbon.models + v));
          blend(
            ribbon.line,
            0.85 * ruled(v * models, swell, models / (width * k))
          );
        }
        const rim = Math.min(v, 1 - v) * width;
        blend(ink, 1 - smooth(0.55, 1.05, rim));
      } else {
        c[0] = paper[0];
        c[1] = paper[1];
        c[2] = paper[2];
        const first = ribbons[0].top[a];
        const last = ribbons[ribbons.length - 1].bottom[a];
        if (y < first || y >= last) {
          // Engraved lines that run beside the gateway and thin out.
          const away = y < first ? first - y : y - last;
          const pitch = 5.5;
          const inside = mark[o + 3] / 255;
          const duty = 0.34 - 0.18 * smooth(0, 300, away);
          blend(
            engraved,
            0.8 * ruled(away / pitch + inside * 0.5, duty, 1 / (pitch * k))
          );
        } else {
          // The open paper: a few lines echo its rim, then nothing.
          const ceiling = ribbons[LOWER - 1].bottom[a];
          const floor = ribbons[LOWER].top[a];
          const away = Math.min(y - ceiling, floor - y);
          blend(ivory, 1);
          const fade =
            (1 - smooth(4, 46, away)) * smooth(10, 130, floor - ceiling);
          blend(engraved, 0.5 * fade * ruled(away / 6, 0.2, 1 / (6 * k)));
        }
      }
      data[o] = c[0];
      data[o + 1] = c[1];
      data[o + 2] = c[2];
      data[o + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  const canvas = canvasOf(W * scale, H * scale);
  const out = canvas.getContext("2d");
  out.imageSmoothingQuality = "high";
  out.drawImage(big, 0, 0, canvas.width, canvas.height);
  out.scale(scale, scale);
  grain(out);
  return canvas;
}
