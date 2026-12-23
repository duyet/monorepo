import type { ReactNode } from "react";

const TAU = Math.PI * 2;
/** The angle between two seeds of a sunflower, 137.5 degrees. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** One decimal, so the server and the browser print the same markup. */
const r = (n: number) => n.toFixed(1);

/** A repeatable random number for step `i` of drawing `seed`. */
function rand(seed: number, i: number): number {
  let h = Math.imul(seed + 1, 374761393) + Math.imul(i + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function path(steps: number, at: (t: number) => [number, number]): string {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const [x, y] = at(i / steps);
    d += `${i ? "L" : "M"}${r(x)} ${r(y)}`;
  }
  return d;
}

type Draw = (seed: number, n: number) => ReactNode;

/** Each takes a seed and an amount and fills a 100 x 100 box. */
const GLYPHS = {
  /** Sunflower: `n` dots, each one golden angle further round. */
  spiral: (_seed, n) => {
    const count = Math.max(3, Math.min(n, 240));
    const step = 44 / Math.sqrt(count);
    return Array.from({ length: count }, (_, i) => {
      const reach = step * Math.sqrt(i + 0.5);
      return (
        <circle
          key={i}
          cx={r(50 + reach * Math.cos(i * GOLDEN))}
          cy={r(50 + reach * Math.sin(i * GOLDEN))}
          r={r(step * (0.42 + 0.28 * (i / count)))}
          fill="currentColor"
        />
      );
    });
  },
  /** Rings that stop at a different angle each. */
  rings: (seed, n) => {
    const count = Math.max(3, Math.min(n, 9));
    return Array.from({ length: count }, (_, i) => {
      const radius = 6 + (40 * i) / (count - 1);
      const from = rand(seed, i) * TAU;
      const sweep = TAU * (0.35 + 0.6 * rand(seed, i + 40));
      return (
        <path
          key={radius}
          d={path(48, (t) => [
            50 + radius * Math.cos(from + sweep * t),
            50 + radius * Math.sin(from + sweep * t),
          ])}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        />
      );
    });
  },
  /** Sun: long and short rays round a disc. */
  rays: (seed, n) => {
    const count = 12 + (n % 5) * 6;
    return (
      <>
        <circle cx="50" cy="50" r="15" fill="currentColor" />
        <path
          d={Array.from({ length: count }, (_, i) => {
            const a = (i / count) * TAU;
            const end = i % 2 ? 34 : 40 + 7 * rand(seed, i);
            return `M${r(50 + 21 * Math.cos(a))} ${r(50 + 21 * Math.sin(a))}L${r(50 + end * Math.cos(a))} ${r(50 + end * Math.sin(a))}`;
          }).join("")}
          stroke="currentColor"
          strokeWidth="2.4"
        />
      </>
    );
  },
  /** Sea: rows of sines, each pushed along by the one above. */
  waves: (seed) =>
    Array.from({ length: 9 }, (_, i) => {
      const push = rand(seed, 1) * TAU + i * 0.8;
      const high = 2 + 3.4 * Math.abs(Math.sin(i * 0.7 + seed));
      return (
        <path
          key={push}
          d={path(40, (t) => [
            4 + 92 * t,
            12 + i * 9.5 + high * Math.sin(t * TAU * 2 + push),
          ])}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
        />
      );
    }),
  /** Rose curve, r = cos(k * angle). */
  rose: (seed) => {
    const k = [3, 5, 7, 4][seed % 4];
    return [44, 31, 18].map((size) => (
      <path
        key={size}
        d={path(180, (t) => {
          const a = t * TAU;
          const reach = size * Math.cos(k * a);
          return [50 + reach * Math.cos(a), 50 + reach * Math.sin(a)];
        })}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    ));
  },
  /** Truchet tiles: quarter circles that join into loops. */
  tiles: (seed) => (
    <path
      d={Array.from({ length: 25 }, (_, i) => {
        const x = 5 + (i % 5) * 18;
        const y = 5 + Math.floor(i / 5) * 18;
        return rand(seed, i) < 0.5
          ? `M${x + 9} ${y}A9 9 0 0 1 ${x} ${y + 9}M${x + 18} ${y + 9}A9 9 0 0 0 ${x + 9} ${y + 18}`
          : `M${x + 9} ${y}A9 9 0 0 0 ${x + 18} ${y + 9}M${x} ${y + 9}A9 9 0 0 1 ${x + 9} ${y + 18}`;
      }).join("")}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
    />
  ),
  /** Two pendulums slowly losing speed. */
  pendulum: (seed) => {
    const [a, b] = [
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 5],
    ][seed % 4];
    return (
      <path
        d={path(420, (t) => {
          const fade = 45 * Math.exp(-1.1 * t);
          const s = t * TAU * 5;
          return [
            50 + fade * Math.sin(a * s + 0.4),
            50 + fade * Math.sin(b * s * 1.002),
          ];
        })}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
      />
    );
  },
  /** Concentric arcs, each opening at a different angle. */
  arcs: (seed, n) => {
    const count = Math.max(3, Math.min(n, 7));
    return Array.from({ length: count }, (_, i) => {
      const radius = 8 + (42 * i) / (count - 1);
      const from = rand(seed, i) * TAU;
      const sweep = TAU * (0.25 + 0.5 * rand(seed, i + 9));
      const [x0, y0] = [
        50 + radius * Math.cos(from),
        50 + radius * Math.sin(from),
      ];
      const [x1, y1] = [
        50 + radius * Math.cos(from + sweep),
        50 + radius * Math.sin(from + sweep),
      ];
      return (
        <path
          key={i}
          d={`M${r(x0)} ${r(y0)}A${r(radius)} ${r(radius)} 0 ${sweep > Math.PI ? 1 : 0} 1 ${r(x1)} ${r(y1)}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        />
      );
    });
  },
  /** A modular grid of squares, some inked. */
  grid: (seed, _n) => {
    const cells = 5;
    const cell = 100 / cells;
    return Array.from({ length: cells * cells }, (_, i) => {
      const k = rand(seed, i);
      if (k < 0.45) return null;
      return (
        <rect
          key={i}
          x={r((i % cells) * cell + 1)}
          y={r(Math.floor(i / cells) * cell + 1)}
          width={r(cell - 2)}
          height={r(cell - 2)}
          fill="currentColor"
          opacity={r(0.35 + k * 0.65)}
        />
      );
    });
  },
  /** Tilted orbits, each with a dot riding it. */
  orbit: (seed, n) => {
    const count = Math.max(2, Math.min(n, 5));
    return Array.from({ length: count }, (_, i) => {
      const radius = 12 + (34 * i) / (count - 1);
      const a = rand(seed, i) * TAU;
      const tilt = rand(seed, i + 40) * 180;
      return (
        <g key={i}>
          <ellipse
            cx="50"
            cy="50"
            rx={r(radius)}
            ry={r(radius * (0.45 + 0.4 * rand(seed, i + 20)))}
            transform={`rotate(${r(tilt)} 50 50)`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle
            cx={r(50 + radius * Math.cos(a))}
            cy={r(50 + radius * Math.sin(a))}
            r="4"
            fill="currentColor"
          />
        </g>
      );
    });
  },
  /** Petals round a center. */
  bloom: (seed, n) => {
    const count = Math.max(5, Math.min(n + 4, 12));
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * TAU + rand(seed, i) * 0.3;
      const reach = 26 + rand(seed, i + 30) * 12;
      const cx = 50 + Math.cos(a) * reach * 0.5;
      const cy = 50 + Math.sin(a) * reach * 0.5;
      return (
        <ellipse
          key={i}
          cx={r(cx)}
          cy={r(cy)}
          rx={r(reach * 0.45)}
          ry={r(7 + rand(seed, i) * 3)}
          transform={`rotate(${r((a * 180) / Math.PI)} ${r(cx)} ${r(cy)})`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      );
    });
  },
  /** A stair of blocks climbing out of a corner. */
  steps: (seed, n) => {
    const count = Math.max(3, Math.min(n, 9));
    return Array.from({ length: count }, (_, i) => {
      const height = 10 + i * (70 / count);
      return (
        <rect
          key={i}
          x={r(8 + i * (84 / count))}
          y={r(92 - height)}
          width={r(84 / count - 1)}
          height={r(height)}
          fill="currentColor"
          opacity={r(0.25 + (i / count) * 0.75)}
        />
      );
    });
  },
  /** A honeycomb, some cells inked. */
  hex: (seed, _n) => {
    const rows = 4;
    const cols = 4;
    const size = 12;
    const dx = size * 1.5;
    const dy = size * Math.sqrt(3);
    return Array.from({ length: rows * cols }, (_, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = 20 + col * dx;
      const cy = 20 + row * dy + (col % 2 ? dy / 2 : 0);
      const points = Array.from({ length: 6 }, (_, k) => {
        const a = (k / 6) * TAU;
        return `${r(cx + size * Math.cos(a))},${r(cy + size * Math.sin(a))}`;
      }).join(" ");
      return rand(seed, i) < 0.5 ? (
        <polygon key={i} points={points} fill="currentColor" opacity="0.75" />
      ) : (
        <polygon
          key={i}
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      );
    });
  },
  /** A comet: a bright head and a bent tail. */
  comet: (seed, _n) => {
    const angle = rand(seed, 1) * TAU;
    const tail = 30 + rand(seed, 2) * 18;
    const head = [68, 34];
    const bend = (rand(seed, 3) - 0.5) * 24;
    const d = Array.from({ length: 24 }, (_, i) => {
      const t = i / 23;
      const x =
        head[0] +
        Math.cos(angle) * tail * t -
        Math.sin(angle) * bend * Math.sin(t * Math.PI);
      const y =
        head[1] +
        Math.sin(angle) * tail * t +
        Math.cos(angle) * bend * Math.sin(t * Math.PI);
      return `${i ? "L" : "M"}${r(x)} ${r(y)}`;
    }).join("");
    return (
      <>
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={r(1.5 + 4 * rand(seed, 4))}
          strokeLinecap="round"
        />
        <circle
          cx={head[0]}
          cy={head[1]}
          r={r(6 + 5 * rand(seed, 5))}
          fill="currentColor"
        />
      </>
    );
  },
  /** An eye: almond, iris and a catchlight. */
  eye: (seed, _n) => {
    const open = 0.55 + rand(seed, 1) * 0.35;
    const iris = 14 + rand(seed, 2) * 8;
    return (
      <>
        <path
          d={`M8 50Q50 ${r(50 - 46 * open)} 92 50Q50 ${r(50 + 46 * open)} 8 50Z`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        />
        <circle
          cx="50"
          cy="50"
          r={r(iris)}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="50" cy="50" r={r(iris * 0.42)} fill="currentColor" />
        <circle
          cx={r(50 + iris * 0.35)}
          cy={r(50 - iris * 0.35)}
          r="2.4"
          fill="currentColor"
        />
      </>
    );
  },
  /** Loops crossing like a knot. */
  knot: (seed, n) => {
    const count = Math.max(2, Math.min(n, 6));
    return Array.from({ length: count }, (_, i) => {
      const radius = 18 + (26 * i) / (count - 1);
      return (
        <ellipse
          key={i}
          cx="50"
          cy="50"
          rx={r(radius)}
          ry={r(radius * 0.5)}
          transform={`rotate(${r((rand(seed, i) - 0.5) * 120 + i * 30)} 50 50)`}
          fill="none"
          stroke="currentColor"
          strokeWidth={r(2 + rand(seed, i + 5))}
          opacity={r(0.5 + rand(seed, i + 9) * 0.5)}
        />
      );
    });
  },
  /** A wandering path on a grid, drawn as one line. */
  maze: (seed, _n) => {
    const size = 8;
    const cell = 100 / size;
    let x = 0;
    let y = 0;
    const d = [`M${r(cell / 2)} ${r(cell / 2)}`];
    const seen = new Set(["0,0"]);
    for (let step = 0; step < 60; step++) {
      const options = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].filter(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        return (
          nx >= 0 && ny >= 0 && nx < size && ny < size && !seen.has(`${nx},${ny}`)
        );
      });
      if (options.length === 0) break;
      const [dx, dy] =
        options[Math.floor(rand(seed, step) * options.length)] ?? options[0];
      x += dx;
      y += dy;
      seen.add(`${x},${y}`);
      d.push(`L${r((x + 0.5) * cell)} ${r((y + 0.5) * cell)}`);
    }
    return (
      <path
        d={d.join("")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    );
  },
} satisfies Record<string, Draw>;

export type GlyphName = keyof typeof GLYPHS;
export const GLYPH_NAMES = Object.keys(GLYPHS) as GlyphName[];

/**
 * A small drawing made of one formula, in the text color. Plain SVG, so it is
 * in the prerendered HTML.
 */
export function Glyph({
  name,
  seed = 1,
  n = 7,
  className,
}: {
  name: GlyphName;
  seed?: number;
  /** How much to draw. `spiral` shows exactly this many dots, up to 240. */
  n?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      data-slot="glyph"
      className={className}
    >
      {GLYPHS[name](seed, n)}
    </svg>
  );
}
