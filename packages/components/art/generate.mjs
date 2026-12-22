/**
 * Redraws the site art: `pnpm --filter @duyet/components run art`.
 *   panels.mjs  -> apps/home/public/art/*.webp  (behind project logos)
 *   footers.mjs -> packages/components/art/*.png (footer patterns)
 */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { FOOTERS, footer } from "./footers.mjs";
import { grain, H, PANELS, W } from "./panels.mjs";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const panelDir = at("../../../apps/home/public/art/");
await mkdir(panelDir, { recursive: true });

for (const [i, panel] of PANELS.entries()) {
  const px = panel.raw
    ? panel.raw()
    : await sharp(Buffer.from(panel.draw())).removeAlpha().raw().toBuffer();
  await sharp(grain(px, i + 1, panel.raw ? 1.5 : 1), {
    raw: { width: W, height: H, channels: 3 },
  })
    .webp({ quality: 74 })
    .toFile(`${panelDir}${panel.name}.webp`);
}

for (const { name, source, crop } of FOOTERS) {
  const file = at(`../../../apps/aesthetic/public/p/${source}.webp`);
  await writeFile(at(`./${name}.png`), await footer(sharp, file, crop));
}
