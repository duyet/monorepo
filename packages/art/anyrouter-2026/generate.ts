/**
 * Draws the cover of the "AnyRouter 2026" post, and its share card.
 *
 * Run with `CHROME=/path/to/chrome pnpm run art:anyrouter-2026` from
 * `packages/art`. The output is committed, because the deploy build has no
 * browser to draw with. What the picture means is in `art.js`.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const chrome = process.env.CHROME;
if (!chrome) throw new Error("Set CHROME to the path of a Chrome binary");

// Set before sharp draws its first text, as in node/render.ts.
process.env.FONTCONFIG_FILE = fileURLToPath(
  new URL("../fonts/fonts.conf", import.meta.url)
);
const { default: sharp } = await import("sharp");

const MEDIA = join(
  import.meta.dirname,
  "../../../apps/blog/public/media/2026/12/anyrouter-2026"
);
const engine = import.meta.resolve("@duyet/art-engine");

const options = {
  svg: readFileSync(join(MEDIA, "logo-anyrouter.svg"), "utf8").replace(
    /<metadata>.*<\/metadata>/s,
    ""
  ),
  scale: 2,
};
const page = `<!doctype html><script type="importmap">${JSON.stringify({
  imports: {
    "@duyet/art-engine": engine,
    "@duyet/art-engine/src/": new URL("./", engine).href,
  },
})}</script><body><script type="module">
import { paint } from "${pathToFileURL(join(import.meta.dirname, "art.js")).href}";
const canvas = paint(${JSON.stringify(options)});
document.body.textContent = "ART" + canvas.toDataURL("image/png") + "END";
</script>`;

const dir = mkdtempSync(join(tmpdir(), "anyrouter-2026-"));
const file = join(dir, "page.html");
writeFileSync(file, page);
const dom = execFileSync(
  chrome,
  [
    "--headless",
    "--no-sandbox",
    "--allow-file-access-from-files",
    "--virtual-time-budget=120000",
    "--dump-dom",
    pathToFileURL(file).href,
  ],
  { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }
);
rmSync(dir, { recursive: true });

const found = dom.match(/<body>ART[^,]*,([^<]*)END/);
if (!found) throw new Error("The page drew nothing");
const art = Buffer.from(found[1], "base64");

const cover = await sharp(art)
  .png({ palette: true, quality: 68, effort: 10, dither: 0 })
  .toFile(join(MEDIA, "thumbnail-2026.png"));

// Set as the header of the post sets it.
const title = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" text-anchor="middle" font-family="Geist" font-weight="500"><text x="598" y="245" font-size="108" letter-spacing="-4.3" fill="#25231e">AnyRouter</text><text x="593" y="453" font-size="240" letter-spacing="-13.2" fill="#a8452c">2026</text></svg>`;
const card = await sharp(await sharp(art).resize(1200, 630).png().toBuffer())
  .composite([{ input: Buffer.from(title) }])
  .png({ palette: true, quality: 90, effort: 10, dither: 0 })
  .toFile(join(MEDIA, "og-2026.png"));

console.log(`cover ${cover.size} bytes, card ${card.size} bytes`);
