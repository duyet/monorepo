/**
 * Builds the agent-facing surface from the rated catalog:
 *
 *   public/data/catalog.json  machine-readable list with absolute URLs
 *   public/llms.txt           llmstxt.org-style index
 *   public/llms-full.txt      every image with description and links
 *
 * Runs before `vite build`, so a deploy can never ship stale agent files.
 * src/data/descriptions.json (id -> sentence) overrides the fallback text.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Pattern, PatternsFile } from "../src/lib/patterns";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = "https://aesthetic.duyet.net";
const SITE_NAME = "Aesthetic";

function readJson<T>(path: string, fallback: T): T {
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, "utf-8")) as T;
}

function write(path: string, content: string) {
  writeFileSync(join(appDir, "public", path), content);
}

const catalog = readJson<PatternsFile>(join(appDir, "src/data/patterns.json"), {
  generatedAt: new Date().toISOString(),
  patterns: [],
});
const descriptions = readJson<Record<string, string>>(
  join(appDir, "src/data/descriptions.json"),
  {}
);

const absolute = (path: string) => `${SITE_URL}${path}`;

function fallbackDescription(pattern: Pattern): string {
  const creator = pattern.source.creator ? ` by ${pattern.source.creator}` : "";
  const tags = pattern.tags.length ? ` Tags: ${pattern.tags.join(", ")}.` : "";
  return `${pattern.title}, from ${pattern.source.name}${creator}.${tags}`;
}

function describe(pattern: Pattern): string {
  return (
    descriptions[pattern.id]?.trim() || fallbackDescription(pattern)
  ).replace(/\s+/g, " ");
}

const images = catalog.patterns.map((pattern) => ({
  id: pattern.id,
  title: pattern.title.replace(/\s+/g, " ").trim(),
  description: describe(pattern),
  tags: pattern.tags,
  palette: pattern.palette,
  width: pattern.width,
  height: pattern.height,
  score: pattern.rating.score,
  rating: pattern.rating,
  source: pattern.source,
  collectedAt: pattern.collectedAt,
  image: absolute(pattern.image),
  thumb: absolute(pattern.thumb),
}));

const catalogFile = {
  name: SITE_NAME,
  url: SITE_URL,
  generatedAt: catalog.generatedAt,
  count: images.length,
  note: "Every image keeps its source, creator and license. Credit the creator and keep the license when reusing an image.",
  images,
};

const llms = `# ${SITE_NAME}

> A collection of backgrounds, vintage patterns and designs at ${SITE_URL} - each image scored, tagged and credited to its source.

Agents can list, read and download every image. All URLs are absolute.

## Catalog

- [catalog.json](${absolute("/data/catalog.json")}): machine-readable list of all ${images.length} images - id, title, description, tags, palette, dimensions, score, source, license, image and thumbnail URLs.
- [llms-full.txt](${absolute("/llms-full.txt")}): the same catalog as markdown, one section per image.

## Reading images

- Full image: \`${SITE_URL}/p/<id>.webp\` (WebP, up to 1600 px on the long edge)
- Thumbnail: \`${SITE_URL}/p/<id>-thumb.webp\` (480 px)

Pick by tag, palette, score or description, then fetch the image URL. Keep the creator and license from each entry; the source URL is always included.

## Contribute

- Send a link: ${absolute("/contribute")}
- Open a PR: edit \`apps/aesthetic/src/data/sources.json\` in https://github.com/duyet/monorepo
- Over MCP: \`pnpm --filter aesthetic mcp\` (stdio) exposes \`list_patterns\`, \`submit_source\`, \`list_accounts\`.
`;

const lines = [
  `# ${SITE_NAME} - full catalog`,
  "",
  `${images.length} images from ${SITE_URL}. Each section has a description, tags, palette, size, score, source and download links.`,
  "",
];
for (const image of images) {
  lines.push(
    `## ${image.title}`,
    "",
    `- id: \`${image.id}\``,
    `- description: ${image.description}`,
    `- tags: ${image.tags.join(", ") || "none"}`,
    `- palette: ${image.palette.join(", ")}`,
    `- size: ${image.width} x ${image.height}`,
    `- score: ${image.score}/100 (resolution ${image.rating.resolution}, sharpness ${image.rating.sharpness}, color ${image.rating.color}, vintage ${image.rating.vintage}, pattern ${image.rating.pattern})`,
    `- source: ${image.source.name}`,
    ...(image.source.creator ? [`- creator: ${image.source.creator}`] : []),
    ...(image.source.license ? [`- license: ${image.source.license}`] : []),
    `- source URL: ${image.source.url}`,
    `- image: ${image.image}`,
    `- thumbnail: ${image.thumb}`,
    ""
  );
}

write("data/catalog.json", `${JSON.stringify(catalogFile, null, 2)}\n`);
write("llms.txt", llms);
write("llms-full.txt", `${lines.join("\n").trimEnd()}\n`);

console.log(
  `agent catalog: ${images.length} image(s) -> public/data/catalog.json, llms.txt, llms-full.txt`
);
