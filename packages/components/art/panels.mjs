/**
 * Picture panels drawn from code: engraved dials, block collages and grain
 * gradients. d3-shape draws the geometry, simplex-noise the texture and
 * Rough.js the hand-made strokes. Same seed, same picture.
 *
 * Every panel keeps its right third calm, so a logo can sit there.
 */
import { arc, curveBasis, curveCatmullRom, line } from "d3-shape";
import rough from "roughjs";
import { createNoise2D } from "simplex-noise";

export const W = 1280;
export const H = 512;
const INK = "#1d1b18";
const PAPER = "#efebdf";

/** Small seeded random (mulberry32). */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v) => Math.round(v * 10) / 10;
const polar = (cx, cy, r, a) => [
  n(cx + r * Math.sin(a)),
  n(cy - r * Math.cos(a)),
];
const stroke = (d, color, width, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
const rect = (x, y, w, h, fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;

/** A compass rose in a graduated ring, half on paper and half on color. */
export function dial({
  seed,
  color,
  mark,
  paper = PAPER,
  turn = 0.16,
  cx = 430,
  cy = 286,
  r = 212,
}) {
  const rnd = random(seed);
  const noise = createNoise2D(rnd);
  const at = `transform="translate(${cx} ${cy})"`;
  const TAU = Math.PI * 2;
  const out = [rect(0, 0, W, H, paper), rect(cx, 0, W - cx, H, color)];

  // Outer rings and ticks
  const ringIn = r * 1.12;
  const ringOut = r * 1.42;
  for (const [rr, w] of [
    [r * 1.74, 1.6],
    [ringOut, 2],
    [ringIn, 1.4],
  ]) {
    out.push(
      `<circle cx="${cx}" cy="${cy}" r="${n(rr)}" fill="none" stroke="${INK}" stroke-opacity=".75" stroke-width="${w}"/>`
    );
  }
  let ticks = "";
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * TAU;
    ticks += `M${polar(cx, cy, ringOut, a)}L${polar(cx, cy, ringOut + (i % 5 ? 6 : 14), a)}`;
  }
  out.push(stroke(ticks, INK, 1.1, 'stroke-opacity=".7"'));

  // Graduated ring: dark stippled blocks between ruled ones
  const blocks = 24;
  for (let i = 0; i < blocks; i++) {
    const a0 = (i / blocks) * TAU + turn;
    const a1 = a0 + TAU / blocks;
    const d = arc()({
      innerRadius: ringIn,
      outerRadius: ringOut,
      startAngle: a0,
      endAngle: a1,
    });
    if (i % 2) {
      out.push(`<path ${at} d="${d}" fill="${INK}" fill-opacity=".82"/>`);
      let specks = "";
      for (let k = 0; k < 260; k++) {
        const a = a0 + rnd() * (a1 - a0);
        const rr = ringIn + rnd() * (ringOut - ringIn);
        if (noise(a * 9, rr / 26) + rnd() * 0.9 > 0.35) {
          const [x, y] = polar(cx, cy, rr, a);
          specks += `M${x} ${y}h${n(1 + rnd() * 2.4)}`;
        }
      }
      out.push(stroke(specks, paper, 1.3, 'stroke-opacity=".62"'));
    } else {
      out.push(`<path ${at} d="${d}" fill="#fbf8ef" fill-opacity=".62"/>`);
      let rules = "";
      for (let k = 1; k < 9; k++) {
        const rr = ringIn + ((ringOut - ringIn) * k) / 9;
        rules += arc()({
          innerRadius: rr,
          outerRadius: rr + 0.01,
          startAngle: a0 + 0.02,
          endAngle: a1 - 0.02,
        });
      }
      out.push(
        `<path ${at} d="${rules}" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width=".9"/>`
      );
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + turn + TAU / 48;
    const [x, y] = polar(cx, cy, r * 1.585, a);
    out.push(
      `<text x="${x}" y="${y}" font-family="monospace" font-size="19" fill="${INK}" text-anchor="middle" dominant-baseline="central" transform="rotate(${n((a * 180) / Math.PI)} ${x} ${y})">${400 + ((i * 101 + seed) % 500)}</text>`
    );
  }

  // Face, shaded with fine radial engraving
  out.push(`<circle cx="${cx}" cy="${cy}" r="${n(r * 1.08)}" fill="#f7f3e8"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${paper}"/>`);
  out.push(
    `<path d="M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}Z" fill="${color}"/>`
  );
  let shade = "";
  for (let i = 0; i < 900; i++) {
    const a = (i / 900) * TAU;
    const reach =
      i % 3 === 0 ? 0.3 : 0.6 + 0.14 * noise(Math.cos(a) * 3, Math.sin(a) * 3);
    shade += `M${polar(cx, cy, r, a)}L${polar(cx, cy, r * reach, a)}`;
  }
  out.push(stroke(shade, INK, 0.7, 'stroke-opacity=".42"'));
  out.push(
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1.6"/>`
  );

  // Accent on the rim
  const m0 = turn + 1.15 + rnd() * 0.3;
  out.push(
    `<path ${at} d="${arc()({ innerRadius: r * 1.0, outerRadius: r * 1.085, startAngle: m0, endAngle: m0 + 0.46 })}" fill="${mark}"/>`
  );

  // Burst of fine needles, lengths from noise
  let needles = "";
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU + turn;
    const len = r * (0.7 + 0.24 * noise(i * 0.9, seed));
    // A needle: narrow at the hub, widest a third of the way out.
    needles += `M${polar(cx, cy, r * 0.1, a)}L${polar(cx, cy, len * 0.42, a - 0.034)}L${polar(cx, cy, len, a)}L${polar(cx, cy, len * 0.42, a + 0.034)}Z`;
  }
  out.push(`<path d="${needles}" fill="${INK}" fill-opacity=".9"/>`);

  // The rose: long points, one side light and the other hatched
  const point = (a, len, width) => {
    const tip = polar(cx, cy, len, a);
    const l = polar(cx, cy, width, a - Math.PI / 4);
    const rr = polar(cx, cy, width, a + Math.PI / 4);
    let hatch = "";
    for (let k = 1; k < 34; k++) {
      const t = k / 34;
      const p = [cx + (tip[0] - cx) * t, cy + (tip[1] - cy) * t];
      const q = [rr[0] + (tip[0] - rr[0]) * t, rr[1] + (tip[1] - rr[1]) * t];
      hatch += `M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`;
    }
    return (
      `<path d="M${cx} ${cy}L${l}L${tip}Z" fill="#fbf8ef" stroke="${INK}" stroke-width="1.1"/>` +
      `<path d="M${cx} ${cy}L${rr}L${tip}Z" fill="#d9d4c6" stroke="${INK}" stroke-width="1.1"/>` +
      stroke(hatch, INK, 0.9, 'stroke-opacity=".7"')
    );
  };
  for (let i = 0; i < 4; i++)
    out.push(point(turn + Math.PI / 4 + (i * Math.PI) / 2, r * 0.7, r * 0.13));
  for (let i = 0; i < 4; i++)
    out.push(point(turn + (i * Math.PI) / 2, r * 1.06, r * 0.19));
  for (const [rr, fill] of [
    [0.15, "#cfcabd"],
    [0.105, "#f7f3e8"],
    [0.05, color],
  ]) {
    out.push(
      `<circle cx="${cx}" cy="${cy}" r="${n(r * rr)}" fill="${fill}" stroke="${INK}" stroke-width="1.3"/>`
    );
  }
  return svg(out.join(""));
}

/** Blocks for the collage. Each fills its own box. */
const block = {
  fan(x, y, w, h, { ground, rnd }) {
    const R = Math.hypot(w, h);
    let rays = "";
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * (Math.PI / 2);
      const from = i % 2 ? 0.52 : 0.16;
      rays += `M${n(x + R * from * Math.sin(a))} ${n(y + h - R * from * Math.cos(a))}L${n(x + R * Math.sin(a))} ${n(y + h - R * Math.cos(a))}`;
    }
    const arcs = [0.16, 0.12, 0.52, 0.78, 0.8]
      .map(
        (k) =>
          `<circle cx="${x}" cy="${y + h}" r="${n(R * k)}" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="1.1"/>`
      )
      .join("");
    return (
      rect(x, y, w, h, ground) +
      stroke(rays, INK, 0.5 + rnd() * 0.3, 'stroke-opacity=".62"') +
      arcs
    );
  },
  moire(x, y, w, h, { ground, dots, mark, rnd }) {
    const c = [0.3, 0.72].map((k) => [
      x + w * (h > w ? 0.3 + 0.4 * rnd() : k),
      y + h * (h > w ? k : 0.3 + 0.4 * rnd()),
    ]);
    let d = "";
    for (let py = y + 4; py < y + h; py += 5) {
      for (let px = x + 4; px < x + w; px += 5) {
        const v = c.reduce(
          (s, [a, b]) => s + Math.sin(Math.hypot(px - a, (py - b) * 1.25) / 7),
          0
        );
        if (v > 0.1) d += `M${px} ${py}h${n(0.8 + v * 0.8)}`;
      }
    }
    const eyes = c
      .map(
        ([a, b]) => `<circle cx="${n(a)}" cy="${n(b)}" r="4" fill="${mark}"/>`
      )
      .join("");
    return (
      rect(x, y, w, h, ground) +
      stroke(d, dots, 1.5, 'stroke-opacity=".62"') +
      eyes
    );
  },
  pegs(x, y, w, h, { ground, wires, rnd, gen }) {
    const cols = Math.max(3, Math.round(w / 38));
    const rows = Math.max(3, Math.round(h / 38));
    const at = (c, r) => [
      n(x + ((c + 0.5) * w) / cols),
      n(y + ((r + 0.5) * h) / rows),
    ];
    let out = rect(x, y, w, h, ground);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const [px, py] = at(c, r);
        out += `<circle cx="${px}" cy="${py}" r="9.5" fill="${INK}" fill-opacity=".17"/><circle cx="${px}" cy="${py}" r="6" fill="${INK}" fill-opacity=".3"/><circle cx="${px}" cy="${py}" r="2.6" fill="${INK}" fill-opacity=".85"/>`;
      }
    }
    wires.forEach((color, i) => {
      const a = at(
        Math.floor(rnd() * (cols / 2)),
        Math.floor(rnd() * (rows - 1))
      );
      const b = at(
        Math.floor(cols / 2 + rnd() * (cols / 2)),
        Math.floor(rnd() * (rows - 1))
      );
      const sag = Math.min(y + h - 12, Math.max(a[1], b[1]) + 34 + 16 * i);
      const d = line().curve(curveBasis)([
        a,
        [a[0] + 8, sag],
        [(a[0] + b[0]) / 2, sag + 6],
        [b[0] - 8, sag],
        b,
      ]);
      for (const p of gen.toPaths(
        gen.path(d, {
          stroke: color,
          strokeWidth: 5,
          roughness: 0.7,
          bowing: 0.4,
          seed: 7 + i,
          disableMultiStroke: true,
        })
      )) {
        out +=
          stroke(
            p.d,
            INK,
            7,
            'stroke-opacity=".28" stroke-linecap="round" transform="translate(2 3)"'
          ) + stroke(p.d, color, 5, 'stroke-linecap="round"');
      }
    });
    return out;
  },
  chart(x, y, w, h, { ground, lines, noise, gen }) {
    let grid = "";
    for (let gx = x; gx <= x + w; gx += 16) grid += `M${n(gx)} ${y}V${y + h}`;
    for (let gy = y; gy <= y + h; gy += 16) grid += `M${x} ${n(gy)}H${x + w}`;
    let out =
      rect(x, y, w, h, ground) + stroke(grid, INK, 0.6, 'stroke-opacity=".2"');
    lines.forEach((color, i) => {
      const pts = Array.from({ length: 15 }, (_, k) => [
        x + (w * k) / 14,
        y + h * (0.46 + 0.1 * i + 0.3 * noise(k * 0.42, i * 9.1)),
      ]);
      const d = line().curve(curveCatmullRom)(pts);
      for (const p of gen.toPaths(
        gen.path(d, { roughness: 0.6, bowing: 0.3, seed: 3 + i })
      ))
        out += stroke(p.d, color, 2.6);
    });
    return out;
  },
  flat: (x, y, w, h, { ground }) => rect(x, y, w, h, ground),
};

/** Blocks of drawing and flat color, side by side. */
export function collage({ seed, blocks, colors: c }) {
  const rnd = random(seed);
  const shared = {
    rnd,
    noise: createNoise2D(rnd),
    gen: rough.generator(),
    dots: PAPER,
    mark: c.mark,
    wires: c.wires,
    lines: c.lines,
  };
  return svg(
    blocks
      .map(
        ([kind, x, y, w, h, ground]) =>
          `<g clip-path="inset(0)"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${block[kind](x, y, w, h, { ...shared, ground })}</svg></g>`
      )
      .join("")
  );
}

const hex = (s) => [1, 3, 5].map((i) => Number.parseInt(s.slice(i, i + 2), 16));

/** A slow sweep between colors, bent by noise. Returns raw RGB. */
export function gradient({ seed, stops }) {
  const noise = createNoise2D(random(seed));
  const colors = stops.map(hex);
  const px = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const v = y / W;
      const bend =
        0.2 * noise(u * 1.5 + 3, v * 2.2) + 0.07 * noise(u * 4, v * 5 + 9);
      // Pushing the grain into the lookup makes colors mix as specks, not blends.
      const t = Math.min(
        0.9999,
        Math.max(
          0,
          u * 0.86 + v * 0.5 - 0.02 + bend + 0.05 * noise(x * 0.9, y * 0.9)
        )
      );
      const k = t * (colors.length - 1);
      const i = Math.floor(k);
      const f = (k - i) ** 2 * (3 - 2 * (k - i));
      for (let ch = 0; ch < 3; ch++)
        px[(y * W + x) * 3 + ch] =
          colors[i][ch] + (colors[i + 1][ch] - colors[i][ch]) * f;
    }
  }
  return px;
}

/** Paper grain over a finished panel (raw RGB, changed in place). */
export function grain(px, seed, amount = 1) {
  const rnd = random(seed);
  const noise = createNoise2D(rnd);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const g =
        amount *
        ((rnd() - 0.5) * 20 +
          7 * noise(x / 2.2, y / 2.6) +
          4 * noise(x / 60, y / 60));
      const i = (y * W + x) * 3;
      for (let ch = 0; ch < 3; ch++)
        px[i + ch] = Math.max(0, Math.min(255, px[i + ch] + g));
    }
  }
  return px;
}

const X = 850; // where the calm right third starts
export const PANELS = [
  {
    name: "dial-ochre",
    draw: () => dial({ seed: 3, color: "#e2cf80", mark: "#bd5a30" }),
  },
  {
    name: "dial-rust",
    draw: () =>
      dial({
        seed: 11,
        color: "#c1683c",
        mark: "#3b5c9c",
        paper: "#e6dfcd",
        turn: 0.3,
        cx: 360,
        cy: 226,
      }),
  },
  {
    name: "dial-blue",
    draw: () =>
      dial({
        seed: 27,
        color: "#89a4c8",
        mark: "#d08a37",
        paper: "#e4e8ea",
        turn: 0.05,
        cx: 480,
        cy: 300,
        r: 226,
      }),
  },
  {
    name: "dial-green",
    draw: () =>
      dial({
        seed: 41,
        color: "#7fa07a",
        mark: "#d9a441",
        paper: "#ece8da",
        turn: 0.4,
        cx: 400,
        cy: 256,
        r: 230,
      }),
  },
  {
    name: "collage-garden",
    draw: () =>
      collage({
        seed: 5,
        colors: {
          mark: "#c4602f",
          wires: ["#a2543a", "#7485a8", "#a2543a"],
          lines: [INK, "#c06a45"],
        },
        blocks: [
          ["flat", 0, 0, 110, H, "#d8cda9"],
          ["flat", 110, 0, 100, H, "#6f9e68"],
          ["fan", 210, 0, 330, 290, "#b9d3c8"],
          ["moire", 210, 290, 330, 222, "#332f2a"],
          ["flat", 540, 0, X - 540, 130, "#7089c6"],
          ["pegs", 540, 130, X - 540, H - 130, "#dcd6ca"],
          ["flat", X, 0, W - X, H, "#6f9e68"],
        ],
      }),
  },
  {
    name: "collage-harbor",
    draw: () =>
      collage({
        seed: 19,
        colors: {
          mark: "#d08a37",
          wires: ["#a2543a", "#6e7f93"],
          lines: [INK, "#b9623f"],
        },
        blocks: [
          ["chart", 0, 0, 300, 180, "#e3dcc0"],
          ["pegs", 0, 180, 300, H - 180, "#c9d3d9"],
          ["moire", 300, 0, 170, H, "#27384a"],
          ["fan", 470, 0, X - 470, 320, "#4a7fae"],
          ["flat", 470, 320, 200, H - 320, "#dbd3bb"],
          ["flat", 670, 320, X - 670, H - 320, "#d99f41"],
          ["flat", X, 0, W - X, H, "#355f8a"],
        ],
      }),
  },
  {
    name: "collage-plum",
    draw: () =>
      collage({
        seed: 33,
        colors: {
          mark: "#9db07a",
          wires: ["#5d7a5a", "#a2543a"],
          lines: [INK, "#7d9468"],
        },
        blocks: [
          ["moire", 0, 0, 230, 340, "#46303f"],
          ["flat", 0, 340, 230, H - 340, "#9bb08c"],
          ["fan", 230, 0, 320, H, "#ead6c4"],
          ["chart", 550, 0, X - 550, 230, "#e4ddc2"],
          ["pegs", 550, 230, X - 550, H - 230, "#ddd2c8"],
          ["flat", X, 0, W - X, H, "#55384c"],
        ],
      }),
  },
  {
    name: "grain-amber",
    raw: () =>
      gradient({
        seed: 2,
        stops: ["#dca25c", "#d9994f", "#c8703c", "#b2502b"],
      }),
  },
  {
    name: "grain-dusk",
    raw: () =>
      gradient({
        seed: 14,
        stops: ["#e8b79a", "#c97f7a", "#6d5a86", "#2f3f6b"],
      }),
  },
  {
    name: "grain-moss",
    raw: () =>
      gradient({
        seed: 23,
        stops: ["#e3d9a4", "#a9b877", "#5f8a63", "#2d5450"],
      }),
  },
];
