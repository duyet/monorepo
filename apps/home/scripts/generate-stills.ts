/**
 * Draws the pictures of `src/lib/stills.ts` into `public/art/`.
 *
 * Run with `CHROME=/path/to/chrome pnpm run art:stills` from `apps/home` after
 * a change in `project-art.ts` or in the art engine. The output is committed
 * because the deploy build has no browser to draw with; a test fails when a
 * picture is missing.
 */

import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ArtSpec } from "@duyet/components/art/arts";
import { FONT, GRAIN } from "@duyet/components/art/live";
import { PROJECT_ART } from "../src/data/project-art";
import { STILLS, type StillSize, stillUrl } from "../src/lib/stills";

const chrome = process.env.CHROME;
if (!chrome) throw new Error("Set CHROME to the path of a Chrome binary");

const PUBLIC = join(import.meta.dirname, "../public");
const ENGINE = join(
  import.meta.dirname,
  "../../../packages/components/art/engine.js"
);

const jobs = Object.entries(PROJECT_ART).flatMap(([name, { art }]) =>
  (name === "AnyRouter" ? (["row", "panel"] as const) : (["row"] as const)).map(
    (size: StillSize) => ({
      url: stillUrl(art as ArtSpec, size),
      art,
      ...STILLS[size],
    })
  )
);

const page = `<!doctype html><body><script type="module">
${readFileSync(ENGINE, "utf8").replaceAll("</script", "<\\/script")}
const out = {};
for (const { url, art, width, height, zoom } of ${JSON.stringify(jobs)}) {
  const w = width * zoom, h = height * zoom;
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const picture = create({ ...art, w, h, grain: ${GRAIN}, font: ${JSON.stringify(FONT)}, card: art.centered ? {} : null });
  picture.frame(canvas.getContext("2d"), picture.still);
  out[url] = canvas.toDataURL("image/webp", 0.8);
}
document.body.textContent = "STILLS" + JSON.stringify(out) + "END";
</script>`;

const dir = mkdtempSync(join(tmpdir(), "stills-"));
const file = join(dir, "page.html");
writeFileSync(file, page);
const dom = execFileSync(
  chrome,
  ["--headless", "--no-sandbox", "--dump-dom", `file://${file}`],
  { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }
);
rmSync(dir, { recursive: true });

const found = dom.match(/<body>STILLS(\{.*\})END/s);
if (!found) throw new Error("The page drew nothing");
const stills: Record<string, string> = JSON.parse(found[1]);

mkdirSync(join(PUBLIC, "art"), { recursive: true });
for (const old of readdirSync(join(PUBLIC, "art"))) {
  if (/^(row|panel)-/.test(old)) rmSync(join(PUBLIC, "art", old));
}
for (const [url, data] of Object.entries(stills)) {
  writeFileSync(join(PUBLIC, url), Buffer.from(data.split(",")[1], "base64"));
}
console.log(`${Object.keys(stills).length} stills`);
