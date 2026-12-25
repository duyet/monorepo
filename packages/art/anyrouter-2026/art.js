/**
 * The cover of the "AnyRouter 2026" post, drawn in a page that `generate.ts`
 * opens. No letters or digits: the blog sets the title over it.
 *
 * Plain paper for the title, closed by the same picture that closes every page
 * of the site: the art footer, coming in through a dot screen.
 */
import { create } from "@duyet/art-engine";

const W = 1200;
const H = 630;
const BAND = 250;
const PAPER = "#f8f3e7";

/** Ordered dither, 8 by 8, as thresholds from 0 to 1. */
function threshold(x, y) {
  let v = 0;
  for (let bit = 0; bit < 3; bit++) {
    const a = (x >> bit) & 1;
    const b = (y >> bit) & 1;
    v = v * 4 + ((a ^ b) * 2 + b);
  }
  return (v + 0.5) / 64;
}

const canvasOf = (width, height) =>
  Object.assign(document.createElement("canvas"), {
    width: Math.ceil(width),
    height: Math.ceil(height),
  });

export function paint({ scale }) {
  const band = canvasOf(W * scale, BAND * scale);
  const on = band.getContext("2d");
  on.scale(scale, scale);
  const art = create({
    pattern: "collage",
    variant: "library",
    palette: "Harbour",
    seed: 9,
    w: W,
    h: BAND,
    scale,
    createCanvas: canvasOf,
  });
  art.frame(on, art.still);

  // The dot screen: cells of 5px, fading in over the first 24 rows.
  const cell = 5;
  const rows = 24;
  on.globalCompositeOperation = "destination-out";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < W / cell; x++) {
      if ((y + 1) / rows <= threshold(x, y)) {
        on.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }

  const canvas = canvasOf(W * scale, H * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(band, 0, (H - BAND) * scale);
  return canvas;
}
