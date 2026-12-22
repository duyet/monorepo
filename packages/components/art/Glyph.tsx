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
