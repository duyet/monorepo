import { cn } from "@duyet/libs/utils";
import { useEffect, useRef } from "react";
import { tw } from "./tw";

/**
 * Perspective field of short dashes, after the spacexsi.com hero art.
 * "horizon": a planet limb arcing up to the right, dense under the arc.
 * "wave": rolling rows of dashes that drift to the accent toward the right.
 *
 * SSR renders only the sized box; the canvas paints in an effect, so static
 * prerendered pages stay deterministic. Colors come from --rd-dot and
 * --rd-dot-accent and are re-read when the theme class on <html> changes.
 */
export type DotFieldVariant = "horizon" | "wave";
export type DotFieldSize = "strip" | "band";

type Field = {
  rows: number;
  zFar: number;
  span: number;
  step: number;
  minStep: number;
  minRow: number;
  dash: number;
  contrast: number;
  limb: (u: number) => number;
  height: (x: number, z: number, t: number) => number;
  keep: (u: number, near: number, shade: number, below: number) => number;
  alpha: (u: number, near: number, shade: number) => number;
  accent: (u: number, shade: number) => number;
};

export const ALPHA_STEPS = 8;
const FRAME_MS = 1000 / 24;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const reach = (u: number) => Math.max(0.04, 0.95 - 0.9 * u);

const FIELDS: Record<DotFieldVariant, Field> = {
  horizon: {
    rows: 30,
    zFar: 14,
    span: 1,
    step: 8,
    minStep: 3.5,
    minRow: 2.2,
    dash: 3.6,
    contrast: 14,
    limb: (u) => 0.1 + 0.48 * (1 - Math.min(1, u / 0.9)) ** 2.2,
    height: (x, z, t) => 0.03 * Math.sin(x * 1.7 + z * 0.8 - t * 0.5),
    keep: (u, _near, _shade, below) =>
      1 - smooth(0.12 * reach(u), reach(u), below),
    alpha: (u, near) => (0.7 + 0.3 * (1 - near)) * (1 - smooth(0.86, 0.97, u)),
    accent: () => 0,
  },
  wave: {
    rows: 52,
    zFar: 3.2,
    span: 1.12,
    step: 9,
    minStep: 5.5,
    minRow: 3,
    dash: 4,
    contrast: 9,
    limb: () => -0.06,
    height: (x, z, t) =>
      0.24 *
        Math.sin(x * 3.4 + z * 2.2 + t * 0.25) *
        Math.cos(z * 1.5 - x * 1.3) +
      0.07 * Math.sin(x * 7.1 - z * 3.0 + t * 0.4),
    keep: (_u, _near, shade) => 0.3 + 0.7 * shade,
    alpha: (_u, near, shade) => (0.42 + 0.58 * shade) * (0.8 + 0.2 * near),
    accent: (u, shade) => smooth(0.22, 0.9, u) * (shade > 0.5 ? 0.85 : 0.45),
  },
};

const MASKS: Record<DotFieldVariant, string> = {
  horizon:
    "[mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]",
  wave: "[mask-image:linear-gradient(to_bottom,transparent,black_18%),linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] [mask-composite:intersect]",
};

function hash2(i: number, j: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Dots for one frame, grouped by bucket: ink buckets 0..ALPHA_STEPS-1, then
 * accent buckets. Each bucket is a flat [x, y, length, ...] list in css px.
 */
export function collectDots(
  variant: DotFieldVariant,
  w: number,
  h: number,
  t: number
): number[][] {
  const field = FIELDS[variant];
  const buckets: number[][] = Array.from({ length: 2 * ALPHA_STEPS }, () => []);
  const focal = w * 0.5;
  const nf = 1 / field.zFar;
  let prev = Number.POSITIVE_INFINITY;
  for (let j = 0; j < field.rows; j++) {
    const z = field.zFar ** (j / (field.rows - 1));
    const near = (1 / z - nf) / (1 - nf);
    const off = near * field.span * h;
    if (prev - off < field.minRow) continue;
    prev = off;
    const len = Math.max(1, Math.min(4, field.dash * (0.35 + 0.65 * near)));
    const step = Math.max(field.minStep, field.step * (0.3 + 0.7 * near));
    for (
      let c = 0, sx = (j % 2) * step * 0.5 - w * 0.05;
      sx < w * 1.05;
      c++, sx += step
    ) {
      const u = sx / w;
      const x = ((sx - w / 2) * z) / focal;
      const hh = field.height(x, z, t);
      const facing = field.height(x, z + 0.12, t) - hh;
      const shade = 0.5 + 0.5 * Math.tanh(facing * field.contrast);
      const hy = h * field.limb(u);
      const sy = hy + off * (1 - hh);
      if (sx < 0 || sx + len > w || sy < 0 || sy > h - 1) continue;
      if (hash2(c, j) >= field.keep(u, near, shade, (sy - hy) / h)) continue;
      const level = Math.min(
        ALPHA_STEPS - 1,
        Math.round(field.alpha(u, near, shade) * (ALPHA_STEPS - 1))
      );
      if (level <= 0) continue;
      const accent = hash2(j + 911, c * 7 + 3) < field.accent(u, shade);
      if (accent) buckets[ALPHA_STEPS + Math.max(level, 5)].push(sx, sy, len);
      else buckets[level].push(sx, sy, len);
    }
  }
  return buckets;
}

function paint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: DotFieldVariant,
  tones: [string, string],
  t: number
) {
  ctx.clearRect(0, 0, w, h);
  const buckets = collectDots(variant, w, h, t);
  for (let b = 0; b < buckets.length; b++) {
    const dots = buckets[b];
    if (dots.length === 0) continue;
    const accent = b >= ALPHA_STEPS;
    ctx.fillStyle = tones[accent ? 1 : 0];
    ctx.globalAlpha =
      ((b % ALPHA_STEPS) / (ALPHA_STEPS - 1)) * (accent ? 0.9 : 1);
    ctx.beginPath();
    for (let i = 0; i < dots.length; i += 3) {
      ctx.rect(dots[i], dots[i + 1], dots[i + 2], 1);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function readTones(el: Element): [string, string] {
  const cs = getComputedStyle(el);
  const v = (name: string, fallback: string) =>
    cs.getPropertyValue(name).trim() || fallback;
  return [
    v("--rd-dot", "rgba(12, 12, 12, 0.55)"),
    v("--rd-dot-accent", "#c45a2d"),
  ];
}

export function DotField({
  variant = "horizon",
  size = "strip",
  className,
}: {
  variant?: DotFieldVariant;
  size?: DotFieldSize;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tones = readTones(document.documentElement);
    let w = 0;
    let h = 0;
    let visible = false;
    let raf = 0;
    let last = 0;
    const t0 = performance.now();

    const draw = (now: number) => {
      paint(ctx, w, h, variant, tones, still ? 0 : (now - t0) / 1000);
      canvas.dataset.ready = "true";
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (now - last >= FRAME_MS) {
        last = now;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (still) draw(performance.now());
      else if (!raf) raf = requestAnimationFrame(loop);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(wrap);
    const mo = new MutationObserver(() => {
      tones = readTones(document.documentElement);
      draw(performance.now());
    });
    mo.observe(document.documentElement, { attributeFilter: ["class"] });
    const onVisibility = () => {
      if (!document.hidden && visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [variant]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative w-full select-none overflow-hidden",
        MASKS[variant],
        size === "band" ? tw.artBand : tw.artStrip,
        className
      )}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100"
      />
    </div>
  );
}
