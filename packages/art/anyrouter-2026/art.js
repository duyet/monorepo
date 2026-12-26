/**
 * The cover of the "AnyRouter 2026" post, drawn in a page that `generate.ts`
 * opens. No letters or digits: the blog sets the title over it.
 *
 * One line comes in, passes the AnyRouter mark and fans out to many models:
 * one key, many models. Drawn like the site's art footer (flat colour, print
 * grain, dot screen), but as its own picture.
 */
const W = 1200;
const H = 630;
const PAPER = "#f8f3e7";
const INK = "#16212b";
const BLUE = "#3d6a8c";
const SKY = "#8aa6b5";
const OCHRE = "#dfa038";
const RUST = "#bd4e2c";

/** The AnyRouter mark, from its logo file. */
const MARK = [
  "M5208 9108 c-102 -165 -346 -575 -781 -1313 -671 -1138 -1030 -1742 -1457 -2455 -320 -533 -914 -1530 -928 -1556 -11 -21 -9 -22 41 -26 28 -3 111 -4 182 -3 72 0 279 2 460 3 l330 2 86 143 c80 131 240 395 754 1237 191 314 496 820 1053 1745 145 242 275 461 288 488 13 26 28 47 33 47 10 0 286 -441 973 -1550 233 -377 624 -1006 868 -1397 l445 -712 543 -3 c298 -2 542 -2 542 0 0 2 -93 150 -206 330 -325 515 -1256 2003 -1484 2372 -114 184 -319 517 -457 740 -557 902 -1209 1948 -1228 1968 -10 11 -21 -1 -57 -60z",
  "M5600 9175 c0 -3 22 -40 48 -83 64 -101 327 -522 428 -684 l79 -127 970 -3 970 -3 73 -23 c258 -79 443 -233 566 -471 67 -129 97 -253 97 -401 0 -128 -8 -184 -46 -297 -92 -276 -338 -507 -622 -585 -72 -19 -108 -21 -480 -25 -222 -3 -403 -7 -403 -9 0 -2 50 -84 112 -182 128 -205 258 -410 513 -817 100 -159 250 -398 334 -530 83 -132 283 -450 443 -707 l293 -467 538 -1 c295 0 537 2 537 5 0 2 -52 89 -116 192 -64 103 -129 208 -144 233 -23 38 -318 510 -877 1402 -67 108 -123 201 -123 205 1 4 37 30 81 56 182 110 396 310 528 495 140 197 250 446 301 687 31 142 39 438 16 590 -61 405 -251 768 -554 1056 -135 129 -260 215 -437 304 -220 109 -400 162 -634 185 -105 10 -2491 15 -2491 5z",
];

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
  const canvas = canvasOf(W * scale, H * scale);
  const ctx = canvas.getContext("2d");
  const art = canvasOf(W * scale, H * scale);
  const on = art.getContext("2d");
  on.scale(scale, scale);

  const node = { x: 600, y: 522, r: 82 };
  const ends = [
    [170, BLUE],
    [242, OCHRE],
    [314, SKY],
    [386, RUST],
    [458, INK],
    [530, OCHRE],
    [602, BLUE],
  ];

  // The routes out, each ending in a block: a model.
  on.lineCap = "butt";
  for (const [y, color] of ends) {
    on.strokeStyle = color;
    on.lineWidth = 16;
    on.beginPath();
    on.moveTo(node.x, node.y);
    on.bezierCurveTo(930, node.y, 930, y, 1110, y);
    on.stroke();
    on.fillStyle = color;
    on.fillRect(1104, y - 27, 96, 54);
  }

  // The footer's shading: a dither that thickens towards the foot of a block.
  const shade = (x0, y0, width, height, color) => {
    on.fillStyle = color;
    for (let y = 0; y < height; y += 3) {
      for (let x = 0; x < width; x += 3) {
        if ((y / height) * 0.75 > threshold(x / 3, y / 3)) {
          on.fillRect(x0 + x, y0 + y, 3, 3);
        }
      }
    }
  };
  for (const [y, color] of ends) {
    shade(1104, y - 27, 96, 54, color === INK ? BLUE : INK);
  }

  // The one line in.
  on.fillStyle = INK;
  on.fillRect(0, node.y - 27, node.x, 54);
  // Requests on their way, as dots of the screen.
  on.fillStyle = PAPER;
  for (let x = 196; x < node.x - node.r - 20; x += 40) {
    on.fillRect(x, node.y - 5, 10, 10);
  }

  // The mark in its ring.
  on.fillStyle = INK;
  on.beginPath();
  on.arc(node.x, node.y, node.r, 0, Math.PI * 2);
  on.fill();
  on.fillStyle = PAPER;
  on.beginPath();
  on.arc(node.x, node.y, node.r - 12, 0, Math.PI * 2);
  on.fill();
  on.save();
  const size = 92;
  on.translate(node.x - size / 2, node.y - size / 2);
  on.scale(size / 801.34, size / 801.34);
  on.translate(-203.66, -206.57);
  on.translate(0, 1254);
  on.scale(0.1, -0.1);
  on.fillStyle = INK;
  for (const d of MARK) on.fill(new Path2D(d));
  on.restore();

  // Print grain: speckle only what is drawn, not the paper in the mark.
  let seed = 9;
  const random = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  const image = on.getImageData(0, 0, art.width, art.height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3] || data[i] > 240) continue;
    const roll = random();
    const shift = roll < 0.12 ? -46 : roll > 0.86 ? 52 : (roll - 0.5) * 18;
    data[i] += shift;
    data[i + 1] += shift;
    data[i + 2] += shift;
  }
  on.putImageData(image, 0, 0);

  // The dot screen: the line in comes out of the paper.
  const cell = 7;
  const columns = 26;
  on.globalCompositeOperation = "destination-out";
  for (let x = 0; x < columns; x++) {
    for (let y = 0; y < H / cell; y++) {
      if ((x + 1) / columns <= threshold(x, y)) {
        on.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(art, 0, 0);
  return canvas;
}
