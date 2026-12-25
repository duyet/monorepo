/**
 * The cover of the "AnyRouter 2026" post, drawn in a page that `generate.ts`
 * opens. No letters or digits: the blog sets the title over it.
 *
 * A quilt of nine tiles, one for each month from April to December. Each tile
 * is a different pattern of the art engine, as each model and app is its own
 * thing, and all of them border the same open paper: the one gateway. The seed
 * head and the shell are forms that grow by adding to themselves.
 *
 * The AnyRouter mark is in the woven stars, lower right: the weave runs on
 * through it and only the colors change.
 */
import { create } from "@duyet/art-engine";
import { film } from "@duyet/art-engine/src/core.js";

const W = 1200;
const H = 630;

const C = {
  ivory: "#f8f3e7",
  sand: "#e6d3b0",
  ink: "#262420",
  clay: "#cb6a47",
  rust: "#a9452b",
  blush: "#e8bfa5",
  ochre: "#dba545",
  sage: "#8fa585",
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
  C.rust,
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
/** The same weave as MIXED, every color a shade darker. */
const MARKED = {
  ...MIXED,
  accent: "#7f3320",
  flat: ["#7f3320", C.clay, C.moss, C.sky, C.clay],
};

/** The open paper, and where the mark is hidden. */
const GATE = [280, 140, 640, 350];
const MARK = { x: 955, y: 370, size: 215 };

const canvasOf = (width, height) =>
  Object.assign(document.createElement("canvas"), {
    width: Math.ceil(width),
    height: Math.ceil(height),
  });

const rect = (...box) => {
  const path = new Path2D();
  path.rect(...box);
  return path;
};

/** A few truchet tiles are always caught in the middle of a turn: finish it. */
function settle(ctx) {
  const rotate = ctx.rotate.bind(ctx);
  const drawImage = ctx.drawImage.bind(ctx);
  const quarter = Math.PI / 2;
  let side = 0; // the tiles at rest come first, at full size
  ctx.rotate = (angle) => rotate(Math.round(angle / quarter) * quarter);
  ctx.drawImage = (tile, _x, _y, width) => {
    side = Math.max(side, width * 1.025);
    drawImage(tile, -side / 2, -side / 2, side, side);
  };
}

/** The outlines of the mark, from its SVG file. */
function markPaths(svg) {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const [left, top, width] = doc.documentElement
    .getAttribute("viewBox")
    .split(" ")
    .map(Number);
  const s = MARK.size / width;
  // The group in the file has translate(0,1254) scale(0.1,-0.1).
  const place = new DOMMatrix([
    s * 0.1,
    0,
    0,
    -s * 0.1,
    MARK.x - left * s,
    MARK.y + (1254 - top) * s,
  ]);
  return [...doc.querySelectorAll("path")].map((path) => {
    const placed = new Path2D();
    placed.addPath(new Path2D(path.getAttribute("d")), place);
    return placed;
  });
}

export function paint({ svg, scale }) {
  const canvas = canvasOf(W * scale, H * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = C.ivory;
  ctx.fillRect(0, 0, W, H);

  const outline = (path, width) => {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = width;
    ctx.stroke(path);
  };
  const within = (path, draw) => {
    ctx.save();
    ctx.clip(path);
    draw();
    ctx.restore();
  };
  /** Lays `draw(u, v)` into a tile; `u`, `v` is its middle. */
  const tile = (x, y, w, h, draw) => {
    const box = rect(x, y, w, h);
    within(box, () => draw(x + w / 2, y + h / 2));
    outline(box, 4);
  };
  /** A pattern `w` by `h` around the middle; `zoom` makes its figures larger. */
  const pattern = (name, colors, seed, w, h, zoom = 1) => {
    const [family, variant] = name.split("/");
    const sheet = canvasOf(w * scale, h * scale);
    const on = sheet.getContext("2d");
    on.scale(scale * zoom, scale * zoom);
    if (variant === "truchet") settle(on);
    const art = create({
      pattern: family,
      variant,
      palette: colors,
      seed,
      grain: 0,
      w: w / zoom,
      h: h / zoom,
      scale: scale * zoom,
      // The engine keeps parts of a drawing at twice its size, which is too
      // few pixels here: give it more of them.
      createCanvas: (a, b) => {
        const part = canvasOf(a * zoom, b * zoom);
        part.getContext("2d").scale(zoom, zoom);
        return part;
      },
    });
    art.frame(on, art.still);
    return (u, v) => ctx.drawImage(sheet, u - w / 2, v - h / 2, w, h);
  };
  /** Rings from the outside in, around a point on the edge of a tile. */
  const rings = (ground, x, y, radius, colors) => () => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, W, H);
    colors.forEach((color, i) => {
      const ring = new Path2D();
      ring.arc(x, y, radius * (1 - i / colors.length), 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill(ring);
      outline(ring, 3);
    });
  };

  const { ink, ivory, clay, ochre, moss, mist } = C;
  tile(-40, -5, 320, 320, pattern("growth/seedhead", WARM, 3, 760, 760));
  tile(
    280,
    -20,
    320,
    160,
    rings(moss, 440, 140, 150, [ochre, moss, ivory, moss, clay])
  );
  tile(600, -20, 160, 160, pattern("tiling/truchet", MIXED, 3, 160, 160, 2));
  tile(760, -20, 160, 160, rings(mist, 760, -20, 160, [ink, mist, ink, clay]));
  tile(920, -5, 320, 320, pattern("tiling/hyperbolic", WARM, 2, 470, 470));
  tile(-40, 315, 320, 320, pattern("growth/ammonite", MIXED, 2, 460, 460));
  tile(
    280,
    490,
    320,
    160,
    rings(ochre, 440, 490, 160, [clay, ochre, ink, ivory])
  );
  tile(600, 490, 320, 160, pattern("tiling/penrose", COOL, 4, 320, 160, 1.7));
  tile(920, 315, 320, 320, (u, v) => {
    pattern("tiling/starwork", MIXED, 3, 320, 320, 1.6)(u, v);
    const marked = pattern("tiling/starwork", MARKED, 3, 320, 320, 1.6);
    for (const path of markPaths(svg)) within(path, () => marked(u, v));
  });
  outline(rect(...GATE), 5);

  film({
    w: W,
    h: H,
    seed: 7,
    grain: 0.2,
    pal: { speck: ink },
    canvas: canvasOf,
  })(ctx);
  return canvas;
}
