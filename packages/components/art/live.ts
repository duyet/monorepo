/**
 * Runs the art on a page. Loaded only when a canvas comes near the viewport,
 * so the engine is never part of a page's first download.
 */
import type { ArtSpec } from "./arts";
import { create, noise } from "./engine";

/** When a canvas moves: always, while its card is hovered, or never. */
export type Play = "always" | "hover" | "never";

type Context = CanvasRenderingContext2D;
type Paint = (ctx: Context, t: number) => void;

interface Scene {
  /** Size of the canvas in its own pixels. */
  width: number;
  height: number;
  /** Size on the page, in CSS pixels. */
  cssWidth: number;
  cssHeight: number;
  still: number;
  paint: Paint;
}

/** Builds a scene for a box of w x h CSS pixels. */
export type Build = (w: number, h: number) => Scene;

/** Film grain on every picture. */
const GRAIN = 0.75;

const FONT = 'Geist, ui-sans-serif, system-ui, "Helvetica Neue", sans-serif';

function surface(w: number, h: number): Context {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: false });
  if (!ctx) throw new Error("Canvas 2D is not available");
  return ctx;
}

/** 8x8 Bayer matrix, the ordered dither every pixel edge uses. */
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
];
const threshold = (x: number, y: number) =>
  (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64;

/**
 * The picture at full resolution. `zoom` draws it that many times larger than
 * it is shown, which gives a thumbnail room for a whole picture.
 */
export function full(art: ArtSpec, zoom = 1): Build {
  return (w, h) => {
    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2) / zoom);
    const picture = create({
      ...art,
      w: w * zoom,
      h: h * zoom,
      grain: GRAIN,
      font: FONT,
      card: art.centered ? {} : null,
    });
    return {
      width: Math.round(w * zoom * dpr),
      height: Math.round(h * zoom * dpr),
      cssWidth: w,
      cssHeight: h,
      still: picture.still,
      paint(ctx, t) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        picture.frame(ctx, t);
      },
    };
  };
}

/** The picture at full resolution, coming in through a dot screen at the top. */
export function band(art: ArtSpec): Build {
  const cell = 4;
  const rows = 32;
  return (w, h) => {
    const scene = full(art)(w, h);
    const cols = Math.ceil(w / cell);
    const holes = surface(cols, rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if ((y + 1) / rows <= threshold(x, y)) holes.fillRect(x, y, 1, 1);
      }
    }
    return {
      ...scene,
      paint(ctx, t) {
        ctx.globalCompositeOperation = "source-over";
        scene.paint(ctx, t);
        ctx.globalCompositeOperation = "destination-out";
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(holes.canvas, 0, 0, cols * cell, rows * cell);
      },
    };
  };
}

/** How much of a cell shows, 0 to 1, for a grid of cells. */
type Cover = (cols: number, rows: number) => (x: number, y: number) => number;

/** The picture as square pixels, cut out by a dithered mask. */
export function pixels(art: ArtSpec, cell: number, cover: Cover): Build {
  return (w, h) => {
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const width = cols * cell;
    const height = rows * cell;
    const picture = create({ ...art, w: width, h: height, grain: GRAIN });
    const big = surface(width, height);

    const mask = surface(cols, rows);
    const data = mask.createImageData(cols, rows);
    const shown = cover(cols, rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (shown(x, y) > threshold(x, y)) {
          data.data[(y * cols + x) * 4 + 3] = 255;
        }
      }
    }
    mask.putImageData(data, 0, 0);

    return {
      width: cols,
      height: rows,
      cssWidth: width,
      cssHeight: height,
      still: picture.still,
      paint(ctx, t) {
        picture.frame(big, t);
        ctx.globalCompositeOperation = "copy";
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(big.canvas, 0, 0, cols, rows);
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(mask.canvas, 0, 0);
      },
    };
  };
}

/** Letters of `source`, at the exact place the browser drew them. */
export function letters(source: HTMLElement, cell: number): Cover {
  return (cols, rows) => {
    const css = getComputedStyle(source);
    const ctx = surface(cols, rows);
    ctx.scale(1 / cell, 1 / cell);
    ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    ctx.letterSpacing =
      css.letterSpacing === "normal" ? "0px" : css.letterSpacing;
    const text = source.textContent ?? "";
    const box = ctx.measureText(text);
    const ascent = box.fontBoundingBoxAscent;
    const line = source.offsetHeight;
    const baseline = (line - ascent - box.fontBoundingBoxDescent) / 2 + ascent;
    ctx.fillText(text, 0, baseline);
    const ink = ctx.getImageData(0, 0, cols, rows).data;
    // The feet of the letters loosen into pixels.
    const from = (baseline - box.actualBoundingBoxAscent * 0.42) / cell;
    const to = (baseline + ascent * 0.24) / cell;
    return (x, y) => {
      if (ink[(y * cols + x) * 4 + 3] < 120) return 0;
      return y < from ? 1 : 1 - 0.95 * ((y - from) / (to - from)) ** 1.4;
    };
  };
}

const RAMP = " .:-=+*oxXO#%@";

/** The picture written in characters: darker spots get heavier letters. */
export function characters(art: ArtSpec): Build {
  const cw = 7;
  const ch = 11;
  return (w, h) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cols = Math.ceil(w / cw);
    const rows = Math.ceil(h / ch);
    const picture = create({ ...art, w: cols * cw, h: rows * ch, grain: 0 });
    const big = surface(cols * cw, rows * ch);
    const small = surface(cols, rows);
    small.imageSmoothingQuality = "high";
    return {
      width: Math.round(w * dpr),
      height: Math.round(h * dpr),
      cssWidth: w,
      cssHeight: h,
      still: picture.still,
      paint(ctx, t) {
        picture.frame(big, t);
        small.drawImage(big.canvas, 0, 0, cols, rows);
        const px = small.getImageData(0, 0, cols, rows).data;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.font = '600 11px "Geist Mono", ui-monospace, monospace';
        ctx.textBaseline = "top";
        for (let y = 0, i = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++, i += 4) {
            const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
            const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
            const mark =
              RAMP[Math.min(RAMP.length - 1, ((1 - light) * RAMP.length) | 0)];
            if (mark === " ") continue;
            ctx.fillStyle = `rgb(${r} ${g} ${b})`;
            ctx.fillText(mark, x * cw, y * ch);
          }
        }
      },
    };
  };
}

/**
 * Loose pixels that gather at the edges of the page: two noise fields, one for
 * where they are and one for their color. `clear` is the width of the text
 * column, which stays empty.
 */
export function mist(colors: readonly string[], clear: number): Build {
  const cell = 6;
  const place = noise(11);
  const tint = noise(29);
  return (w, h) => {
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const free = Math.max(0, (w - clear) / 2 / cell);
    return {
      width: cols,
      height: rows,
      cssWidth: cols * cell,
      cssHeight: rows * cell,
      still: 0,
      paint(ctx, t) {
        ctx.clearRect(0, 0, cols, rows);
        if (free < 6) return;
        for (let x = 0; x < cols; x++) {
          const edge = Math.min(x, cols - 1 - x) / free;
          if (edge >= 1) continue;
          const reach = 0.5 * (1 - edge) ** 1.6;
          for (let y = 0; y < rows; y++) {
            const cloud = place(x * 0.028, y * 0.028 + t * 0.04, t * 0.05);
            const amount = (cloud + 0.18) * reach;
            if (amount <= threshold(x, y)) continue;
            const c = tint(x * 0.02, y * 0.02, t * 0.03);
            ctx.fillStyle = colors[c < -0.12 ? 0 : c < 0.22 ? 1 : 2];
            ctx.fillRect(x, y, 1, 1);
          }
        }
      },
    };
  };
}

export interface RunOptions {
  /** Shortest time between two frames, in milliseconds. */
  every?: number;
  play?: Play;
  /** The element whose hover starts the art, for `play: "hover"`. */
  hover?: Element | null;
  onReady?: () => void;
}

let queue: Promise<unknown> = Promise.resolve();

/** Resolves when it is this picture's turn: one is drawn per frame. */
export function turn(): Promise<unknown> {
  queue = queue.then(() => new Promise(requestAnimationFrame));
  return queue;
}

/** Canvases moving right now. Together they may use an eighth of the time. */
let moving = 0;
const REST = 8;

/**
 * Keeps `canvas` drawn at the size of `box` and moving while it is on screen.
 * Under reduced motion it draws one still. Returns a function that stops it.
 */
export function run(
  canvas: HTMLCanvasElement,
  box: HTMLElement,
  build: Build,
  { every = 33, play = "always", hover, onReady }: RunOptions = {}
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scene: Scene | null = null;
  let size = "";
  let seen = false;
  let hovered = false;
  let raf = 0;
  let last = 0;
  let cost = 0;
  let t = 0;

  const rebuild = () => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    const first = scene === null;
    scene = build(w, h);
    canvas.width = scene.width;
    canvas.height = scene.height;
    canvas.style.width = `${scene.cssWidth}px`;
    canvas.style.height = `${scene.cssHeight}px`;
    if (first) t = scene.still;
    scene.paint(ctx, t);
    if (first) onReady?.();
  };

  const step = (now: number) => {
    raf = requestAnimationFrame(step);
    const passed = now - last;
    // A slow frame earns a longer rest, so the page keeps most of the time.
    if (!scene || passed < Math.max(every, cost * REST * moving)) return;
    last = now;
    t += Math.min(passed, 250) / 1000;
    const start = performance.now();
    scene.paint(ctx, t);
    cost += (performance.now() - start - cost) * 0.2;
  };

  const halt = () => {
    if (!raf) return;
    moving--;
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const sync = () => {
    const wanted =
      seen &&
      !calm.matches &&
      (play === "always" || (play === "hover" && hovered));
    if (wanted && !raf) {
      moving++;
      last = performance.now();
      raf = requestAnimationFrame(step);
    } else if (!wanted) {
      halt();
    }
  };

  const enter = () => {
    hovered = true;
    sync();
  };
  const leave = () => {
    hovered = false;
    sync();
  };

  const resize = new ResizeObserver(rebuild);
  const view = new IntersectionObserver((entries) => {
    seen = entries[entries.length - 1].isIntersecting;
    sync();
  });
  rebuild();
  resize.observe(box);
  view.observe(box);
  calm.addEventListener("change", sync);
  hover?.addEventListener("pointerenter", enter);
  hover?.addEventListener("pointerleave", leave);

  return () => {
    halt();
    resize.disconnect();
    view.disconnect();
    calm.removeEventListener("change", sync);
    hover?.removeEventListener("pointerenter", enter);
    hover?.removeEventListener("pointerleave", leave);
  };
}
