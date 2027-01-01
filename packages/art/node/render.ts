/** Draws plates and the share cards that carry them, as image files. */
import { fileURLToPath } from "node:url";
import {
  type Cover,
  create,
  PATTERNS,
  type PlatePalette,
} from "@duyet/art-engine";
import sharp, { type Sharp } from "sharp";
import { Lettering, PlateCanvas } from "./canvas";

/** Heavier than the engine's default, as in the approved preview. */
const GRAIN = 0.75;

/**
 * Adds `fonts/` to the fonts that SVG text can name. It has to be set before
 * the process draws its first text, and it holds for all text after that, so
 * cards in other type belong in another script.
 */
process.env.FONTCONFIG_FILE = fileURLToPath(
  new URL("../fonts/fonts.conf", import.meta.url)
);

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const lettering = new Lettering();

/** Sets the lettering the last drawing asked for. False when there was none. */
async function setLettering(): Promise<boolean> {
  const missing = [...lettering.missing];
  if (missing.length === 0) return false;
  for (const [key, { text, size, align }] of missing) {
    const w = Math.ceil(size * (text.length + 2) * 2);
    const h = size * 3;
    const ox = w / 2;
    const oy = size * 2;
    const anchor = { center: "middle", right: "end" }[align] ?? "start";
    const { data } = await sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="${ox}" y="${oy}" text-anchor="${anchor}" font-family="Instrument Serif" font-style="italic" font-size="${size}">${escape(text)}</text></svg>`
      )
    )
      .extractChannel("alpha")
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alpha = Float32Array.from(data, (v) => v / 255);
    lettering.ready.set(key, { x: 0, y: 0, w, h, ox, oy, data: alpha });
    lettering.missing.delete(key);
  }
  return true;
}

type Plate = Pick<Cover, "pattern" | "palette" | "seed"> &
  ({ variant: string } | { ground: keyof PlatePalette | "ground" });

/** A plate, or with `ground` the bare paper that type stands on. */
export async function renderPlate(
  plate: Plate,
  w: number,
  h: number
): Promise<Sharp> {
  for (;;) {
    const canvas = new PlateCanvas(w, h, lettering);
    create({
      grain: GRAIN,
      ...plate,
      w,
      h,
      createCanvas: (a, b) => new PlateCanvas(a, b, lettering),
    }).frame(canvas.getContext("2d"));
    if (await setLettering()) continue;
    return sharp(canvas.data, { raw: { width: w, height: h, channels: 4 } });
  }
}

// ── Share card ──────────────────────────────────────────────────────────────

const CARD = { width: 1200, height: 630, type: 720 };
const PAD = 56;
const FOOT = CARD.height - 58;
/** Room for the title: clear of the name of the site at the top. */
const TITLE = { width: CARD.type - PAD - 44, height: FOOT - 140, lead: 1.02 };
const TITLE_SIZES = [
  168, 152, 138, 124, 114, 104, 96, 88, 80, 72, 64, 56, 50, 44, 38,
];
const TRACKING = -0.04;
/** The mark of duyet.net: a "d" of four blocks. */
const MARK = "M10 10h14v44H10zM24 10h14v14H24zM24 40h14v14H24zM38 24h14v16H38z";

const widths = new Map<string, number>();
/** Width of a word per pixel of type size. */
async function wordWidth(word: string): Promise<number> {
  const known = widths.get(word);
  if (known !== undefined) return known;
  const { info } = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${120 * word.length + 100}" height="300"><text x="50" y="180" font-family="Geist" font-weight="500" font-size="100">${escape(word)}</text></svg>`
    )
  )
    .trim({ background: "#00000000" })
    .toBuffer({ resolveWithObject: true });
  const width = info.width / 100 + 0.04 + TRACKING * [...word].length;
  widths.set(word, width);
  return width;
}

/** The title in the largest size that fits, and no stray last word. */
async function setTitle(title: string) {
  const words = title.split(/\s+/).filter(Boolean);
  if (words.length === 0) return { size: 0, lines: [] };
  const each = await Promise.all(words.map(wordWidth));
  const wrap = (most: number) => {
    const lines: { text: string; width: number }[] = [];
    words.forEach((word, i) => {
      const last = lines.at(-1);
      if (last && last.width + 0.22 + each[i] <= most) {
        last.text += ` ${word}`;
        last.width += 0.22 + each[i];
      } else lines.push({ text: word, width: each[i] });
    });
    return lines;
  };
  const smallest = TITLE_SIZES[TITLE_SIZES.length - 1];
  for (const size of TITLE_SIZES) {
    let most = TITLE.width / size;
    let lines = wrap(most);
    const fits =
      lines.every((line) => line.width <= most) &&
      lines.length <= (size > 50 ? 4 : 6) &&
      lines.length * size * TITLE.lead <= TITLE.height;
    if (!fits && size !== smallest) continue;
    // Break it so that no line is much longer than the rest.
    for (;;) {
      most -= 0.1;
      const next = wrap(most);
      if (next.length > lines.length || next.some((l) => l.width > most)) break;
      lines = next;
    }
    return { size, lines: lines.map((line) => line.text) };
  }
  return { size: smallest, lines: [title] };
}

/** A 1200×630 share card: the title on paper, the plate beside it. */
export async function renderPlateCard(
  title: string,
  cover: Cover
): Promise<Buffer> {
  const { width, height, type } = CARD;
  const { pattern, palette } = cover;
  const colors = PATTERNS[pattern].palettes[palette] as PlatePalette;
  // A painting has its type on its own ground, a plate on paper.
  const painted = pattern === "gouache";
  const ink = painted ? colors.chalk : colors.ink;
  const { size, lines } = await setTitle(title);
  const text = lines.map((line, i) => {
    const y = FOOT - (lines.length - 1 - i) * size * TITLE.lead;
    return `<text x="${PAD}" y="${y}" font-size="${size}" letter-spacing="${size * TRACKING}">${escape(line)}</text>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${type}" height="${height}" font-family="Geist" font-weight="500" fill="${ink}"><svg x="${PAD}" y="56" width="46" height="46" viewBox="10 10 44 44"><path d="${MARK}"/></svg><text x="${PAD + 58}" y="92" font-size="38" letter-spacing="-0.8">duyet.net</text>${text.join("")}</svg>`;
  const [paper, art] = await Promise.all([
    renderPlate(
      { pattern, palette, ground: painted ? "ground" : "paper", seed: 3 },
      type,
      height
    ),
    renderPlate(cover, width - type, height),
  ]);
  return sharp({ create: { width, height, channels: 3, background: "#fff" } })
    .composite([
      { input: await paper.png().toBuffer(), left: 0, top: 0 },
      { input: await art.png().toBuffer(), left: type, top: 0 },
      { input: Buffer.from(svg), left: 0, top: 0 },
    ])
    .png({ palette: true, colours: 128, effort: 7 })
    .toBuffer();
}
