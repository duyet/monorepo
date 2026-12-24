/**
 * The part of a 2D canvas that a plate needs, in plain JavaScript, so the build
 * needs no native canvas library and every machine draws the same pixels.
 *
 * It fills and clips polygons, copies pixels, and stamps lettering that
 * `render.ts` has prepared. It has no curves, strokes, gradients or scaling.
 */

/** Coverage from 0 to 1 over a box of the canvas. */
interface Mask {
  x: number;
  y: number;
  w: number;
  h: number;
  data: Float32Array;
}

/** A piece of lettering; `ox`, `oy` is where its anchor stands on the mask. */
export interface Stamp extends Mask {
  ox: number;
  oy: number;
}

/** Finished lettering by text, size and alignment, and what is still to do. */
export class Lettering {
  readonly ready = new Map<string, Stamp>();
  readonly missing = new Map<
    string,
    { text: string; size: number; align: string }
  >();

  get(text: string, size: number, align: string): Stamp | undefined {
    const key = `${align}/${size}/${text}`;
    const stamp = this.ready.get(key);
    if (!stamp) this.missing.set(key, { text, size, align });
    return stamp;
  }
}

type Point = [x: number, y: number];

interface State {
  fillStyle: string;
  globalAlpha: number;
  globalCompositeOperation: string;
  font: string;
  textAlign: string;
  clip: Mask | null;
  /** Origin and angle for lettering. */
  at: { x: number; y: number; angle: number };
}

/**
 * How much of each pixel a path covers. Every edge adds the area to its right,
 * so a running sum along a row is the winding number.
 */
function cover(
  paths: Point[][],
  x0: number,
  y0: number,
  x1: number,
  y1: number
): Mask | null {
  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  for (const path of paths)
    for (const [x, y] of path) {
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  left = Math.max(x0, Math.floor(left));
  top = Math.max(y0, Math.floor(top));
  right = Math.min(x1, Math.ceil(right));
  bottom = Math.min(y1, Math.ceil(bottom));
  const w = right - left;
  const h = bottom - top;
  if (!(w > 0 && h > 0)) return null;

  const row = w + 2;
  const sum = new Float32Array(row * h);
  for (const path of paths)
    for (let i = 0; i < path.length; i++) {
      const a = path[i];
      const b = path[(i + 1) % path.length];
      if (a[1] === b[1]) continue;
      const sign = a[1] < b[1] ? 1 : -1;
      const [from, to] = sign > 0 ? [a, b] : [b, a];
      const slope = (to[0] - from[0]) / (to[1] - from[1]);
      const start = Math.max(from[1], top);
      const end = Math.min(to[1], bottom);
      for (let y = Math.floor(start); y < end; y++) {
        const ya = Math.max(y, start);
        const yb = Math.min(y + 1, end);
        const height = (yb - ya) * sign;
        const u0 = from[0] + (ya - from[1]) * slope - left;
        const v0 = from[0] + (yb - from[1]) * slope - left;
        const u = Math.min(w, Math.max(0, u0));
        const v = Math.min(w, Math.max(0, v0));
        const lo = Math.min(u, v);
        const hi = Math.max(u, v);
        const at = (y - top) * row;
        const first = Math.floor(lo);
        if (hi <= first + 1) {
          const part = height * (first + 1 - (lo + hi) / 2);
          sum[at + first] += part;
          sum[at + first + 1] += height - part;
          continue;
        }
        // The edge crosses several pixels of this row: share it out.
        const per = height / (hi - lo);
        let before = 0;
        let x = first;
        for (; x < hi; x++) {
          const enter = Math.max(lo, x);
          const leave = Math.min(hi, x + 1);
          const here =
            ((leave - enter) * per * (enter + leave - 2 * lo)) / 2 +
            (x + 1 - leave) * per * (leave - lo);
          sum[at + x] += here - before;
          before = here;
        }
        sum[at + x] += height - before;
      }
    }
  const data = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let winding = 0;
    for (let x = 0; x < w; x++) {
      winding += sum[y * row + x];
      data[y * w + x] = Math.min(1, Math.abs(winding));
    }
  }
  return { x: left, y: top, w, h, data };
}

const both = (a: Mask, b: Mask): Mask => {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const w = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - x);
  const h = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - y);
  const data = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      data[j * w + i] =
        a.data[(y + j - a.y) * a.w + x + i - a.x] *
        b.data[(y + j - b.y) * b.w + x + i - b.x];
  return { x, y, w, h, data };
};

class Context {
  fillStyle = "#000000";
  globalAlpha = 1;
  globalCompositeOperation = "source-over";
  font = "";
  textAlign = "left";
  textBaseline = "alphabetic";
  imageSmoothingEnabled = true;
  private clipMask: Mask | null = null;
  private at = { x: 0, y: 0, angle: 0 };
  private paths: Point[][] = [];
  private stack: State[] = [];

  constructor(
    private readonly canvas: PlateCanvas,
    private readonly lettering: Lettering
  ) {}

  save(): void {
    this.stack.push({
      fillStyle: this.fillStyle,
      globalAlpha: this.globalAlpha,
      globalCompositeOperation: this.globalCompositeOperation,
      font: this.font,
      textAlign: this.textAlign,
      clip: this.clipMask,
      at: this.at,
    });
  }
  restore(): void {
    const state = this.stack.pop();
    if (!state) return;
    const { clip, at, ...rest } = state;
    Object.assign(this, rest);
    this.clipMask = clip;
    this.at = at;
  }
  /** Moves and turns lettering only; paths come in pixels. */
  translate(x: number, y: number): void {
    this.at = { ...this.at, x: this.at.x + x, y: this.at.y + y };
  }
  rotate(angle: number): void {
    this.at = { ...this.at, angle: this.at.angle + angle };
  }

  beginPath(): void {
    this.paths = [];
  }
  moveTo(x: number, y: number): void {
    this.paths.push([[x, y]]);
  }
  lineTo(x: number, y: number): void {
    this.paths[this.paths.length - 1].push([x, y]);
  }
  /** A filled path is closed as it is. */
  closePath(): void {}
  rect(x: number, y: number, w: number, h: number): void {
    this.paths.push([
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ]);
  }

  private covered(): Mask | null {
    const { width, height } = this.canvas;
    const c = this.clipMask;
    return c
      ? cover(this.paths, c.x, c.y, c.x + c.w, c.y + c.h)
      : cover(this.paths, 0, 0, width, height);
  }
  clip(): void {
    const mask = this.covered();
    if (!mask)
      this.clipMask = { x: 0, y: 0, w: 0, h: 0, data: new Float32Array(0) };
    else this.clipMask = this.clipMask ? both(this.clipMask, mask) : mask;
  }
  fill(): void {
    const mask = this.covered();
    if (mask) this.stamp(mask);
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    const paths = this.paths;
    this.paths = [];
    this.rect(x, y, w, h);
    this.fill();
    this.paths = paths;
  }
  fillText(text: string, x: number, y: number): void {
    const size = Math.max(
      1,
      Math.round(Number(/([\d.]+)px/.exec(this.font)?.[1]))
    );
    const glyphs = this.lettering.get(text, size, this.textAlign);
    if (!glyphs) return;
    const cos = Math.cos(this.at.angle);
    const sin = Math.sin(this.at.angle);
    const u = this.at.x + x * cos - y * sin;
    const v = this.at.y + x * sin + y * cos;
    const { width, height } = this.canvas;
    const reach = Math.ceil(Math.hypot(glyphs.w, glyphs.h));
    const left = Math.max(0, Math.floor(u) - reach);
    const top = Math.max(0, Math.floor(v) - reach);
    const w = Math.min(width, Math.ceil(u) + reach) - left;
    const h = Math.min(height, Math.ceil(v) + reach) - top;
    if (w <= 0 || h <= 0) return;
    const pixel = (i: number, j: number) =>
      i < 0 || j < 0 || i >= glyphs.w || j >= glyphs.h
        ? 0
        : glyphs.data[j * glyphs.w + i];
    const data = new Float32Array(w * h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const dx = left + i + 0.5 - u;
        const dy = top + j + 0.5 - v;
        const a = dx * cos + dy * sin + glyphs.ox - 0.5;
        const b = dy * cos - dx * sin + glyphs.oy - 0.5;
        const p = Math.floor(a);
        const q = Math.floor(b);
        const s = a - p;
        const t = b - q;
        data[j * w + i] =
          (pixel(p, q) * (1 - s) + pixel(p + 1, q) * s) * (1 - t) +
          (pixel(p, q + 1) * (1 - s) + pixel(p + 1, q + 1) * s) * t;
      }
    this.stamp({ x: left, y: top, w, h, data });
  }

  /** Lays the fill colour on, or takes ink off, as much as the mask says. */
  private stamp(mask: Mask): void {
    const { width, data } = this.canvas;
    const hex = Number.parseInt(this.fillStyle.slice(1), 16);
    const [r, g, b] =
      this.fillStyle.length === 4
        ? [...this.fillStyle.slice(1)].map((c) => Number.parseInt(c + c, 16))
        : [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
    const erase = this.globalCompositeOperation === "destination-out";
    const m = this.clipMask ? both(mask, this.clipMask) : mask;
    for (let j = 0, k = 0; j < m.h; j++)
      for (
        let i = 0, o = ((m.y + j) * width + m.x) * 4;
        i < m.w;
        i++, k++, o += 4
      ) {
        const a = m.data[k] * this.globalAlpha;
        if (a <= 0) continue;
        if (erase) data[o + 3] *= 1 - a;
        else over(data, o, r, g, b, a);
      }
  }

  createImageData(w: number, h: number) {
    return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
  }
  getImageData(x: number, y: number, w: number, h: number) {
    const image = this.createImageData(w, h);
    const { width, data } = this.canvas;
    for (let j = 0; j < h; j++) {
      const from = ((y + j) * width + x) * 4;
      image.data.set(data.subarray(from, from + w * 4), j * w * 4);
    }
    return image;
  }
  putImageData(
    image: { width: number; height: number; data: Uint8ClampedArray },
    x: number,
    y: number
  ): void {
    const { width, data } = this.canvas;
    const row = image.width * 4;
    for (let j = 0; j < image.height; j++)
      data.set(
        image.data.subarray(j * row, (j + 1) * row),
        ((y + j) * width + x) * 4
      );
  }
  /** Lays one canvas on another at its own size. */
  drawImage(source: PlateCanvas, x: number, y: number): void {
    const { width, height, data } = this.canvas;
    const c = this.clipMask;
    for (let j = 0; j < source.height; j++)
      for (let i = 0; i < source.width; i++) {
        const u = x + i;
        const v = y + j;
        if (u < 0 || v < 0 || u >= width || v >= height) continue;
        const inside =
          !c || (u >= c.x && v >= c.y && u < c.x + c.w && v < c.y + c.h);
        if (!inside) continue;
        const from = (j * source.width + i) * 4;
        const a =
          (source.data[from + 3] / 255) *
          (c ? c.data[(v - c.y) * c.w + u - c.x] : 1);
        if (a <= 0) continue;
        const [r, g, b] = [
          source.data[from],
          source.data[from + 1],
          source.data[from + 2],
        ];
        over(data, (v * width + u) * 4, r, g, b, a);
      }
  }
}

function over(
  data: Uint8ClampedArray,
  o: number,
  r: number,
  g: number,
  b: number,
  a: number
): void {
  const under = (data[o + 3] / 255) * (1 - a);
  const alpha = a + under;
  data[o] = (r * a + data[o] * under) / alpha;
  data[o + 1] = (g * a + data[o + 1] * under) / alpha;
  data[o + 2] = (b * a + data[o + 2] * under) / alpha;
  data[o + 3] = alpha * 255;
}

export class PlateCanvas {
  readonly data: Uint8ClampedArray;
  private readonly context: Context;

  constructor(
    readonly width: number,
    readonly height: number,
    lettering: Lettering
  ) {
    this.data = new Uint8ClampedArray(width * height * 4);
    this.context = new Context(this, lettering);
  }
  getContext(_type: "2d"): Context {
    return this.context;
  }
}
