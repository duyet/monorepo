#!/usr/bin/env tsx
/** Renders public/og.png (1200×630) from the archive's own palette. */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(
  readFileSync(join(appDir, "src", "data", "patterns.json"), "utf-8")
) as { patterns: { palette: string[] }[] };

const swatches = data.patterns
  .flatMap((pattern) => pattern.palette)
  .filter((hex, index, all) => all.indexOf(hex) === index)
  .slice(0, 12);

const swatchWidth = 84;
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#f5efe3"/>
  <rect x="28" y="28" width="1144" height="574" fill="none" stroke="#241f18" stroke-width="2"/>
  <text x="80" y="140" font-family="monospace" font-size="22" letter-spacing="6" fill="#a8492a">AESTHETIC.DUYET.NET</text>
  <text x="80" y="268" font-family="Georgia, 'Palatino Linotype', serif" font-size="82" fill="#241f18">The vintage</text>
  <text x="80" y="356" font-family="Georgia, 'Palatino Linotype', serif" font-size="82" font-style="italic" fill="#241f18">pattern archive</text>
  <text x="80" y="418" font-family="Georgia, serif" font-size="26" fill="#6f6355">Textile motifs, ornamental wallpapers and folk backgrounds, collected and rated.</text>
  <g transform="translate(80, 480)">
    ${swatches
      .map(
        (hex, index) =>
          `<rect x="${index * (swatchWidth + 8)}" y="0" width="${swatchWidth}" height="${swatchWidth}" fill="${hex}"/>`
      )
      .join("")}
  </g>
  <text x="1120" y="560" text-anchor="end" font-family="monospace" font-size="18" fill="#6f6355">${data.patterns.length} patterns</text>
</svg>`;

const png = await sharp(Buffer.from(svg)).png().toBuffer();
writeFileSync(join(appDir, "public", "og.png"), png);
console.log(`Wrote public/og.png (${Math.round(png.length / 1024)} KB)`);
