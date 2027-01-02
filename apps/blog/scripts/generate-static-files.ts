/**
 * Prebuild script: generates static files for the blog
 * - public/robots.txt
 * - public/rss.xml
 * - public/llms.txt
 * - public/llms-full.txt
 * - public/ping.json
 *
 * These replace the Next.js route.ts API handlers.
 */

import { mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Post } from "@duyet/interfaces";
import { getAllCategories, getAllPosts } from "@duyet/libs/getPost";
import { getSlug } from "@duyet/libs/getSlug";
import RSS from "rss";
import {
  isShortformFile,
  parseShortform,
} from "../lib/shortform-parse";

const PUBLIC_DIR = join(import.meta.dirname!, "..", "public");
const SHORTFORMS_DIR = join(import.meta.dirname!, "..", "_shortforms");
const ATTACHMENTS_DIR = join(SHORTFORMS_DIR, "attachments");
const SITE_URL = "https://blog.duyet.net";

/**
 * `YYYY-MM-DD` for a date, in UTC — the format every consumer below wants
 * (llms.txt, sitemap `<lastmod>`, and the frontmatter of the generated `.md`
 * exports). UTC so a post dated `2026-01-01` never renders as `2025-12-31`
 * west of Greenwich.
 *
 * Throws on an unparseable value, exactly as the inline
 * `new Date(x).toISOString()` did: an unparseable frontmatter date is a
 * content bug the build should surface, not paper over.
 */
function isoDate(value: Date | string): string {
  return new Date(value).toISOString().slice(0, 10);
}

/** `isoDate` for "now", for the static pages whose `<lastmod>` is build time. */
function today(): string {
  return isoDate(new Date());
}

// ── shortform notes ───────────────────────────────────────────────────────────
// Obsidian `![[file.png]]` embeds need resolution to markdown images. This
// generator runs outside Vite (no import.meta.glob), so attachments are read
// from the filesystem and mapped to the /media/notes/ URLs they are copied to
// below. The embed *rewriting* is shared with the browser loader via
// `parseShortform`; only the filename→URL lookup differs between the two.
const ATTACHMENTS_CACHE = new Map<string, string>();
try {
  const files = readdirSync(ATTACHMENTS_DIR);
  for (const file of files) {
    ATTACHMENTS_CACHE.set(file, `/media/notes/${file}`);
  }
} catch {
  // attachments dir may not exist
}

// ── shortform notes ───────────────────────────────────────────────────────────
// Read the Obsidian-style notes straight off disk (the Vite loader in
// lib/shortforms.ts uses import.meta.glob, which isn't available in this
// script) using the shared helpers so ids and embed URLs match the live
// /note/$id routes. A note this filter drops is a note the live router 404s
// on, so it must not get a generated .md, sitemap entry, or llms.txt line.
interface NoteEntry {
  id: string;
  title?: string;
  date: Date;
  body: string;
  excerpt: string;
}

function getNotes(): NoteEntry[] {
  let files: string[];
  try {
    files = readdirSync(SHORTFORMS_DIR).filter(isShortformFile);
  } catch {
    return [];
  }
  return files
    .map((file) => {
      const raw = readFileSync(join(SHORTFORMS_DIR, file), "utf-8");
      const note = parseShortform(file, raw, (name) =>
        ATTACHMENTS_CACHE.get(name)
      );
      return { ...note, date: new Date(note.date) };
    })
    .filter((n) => !Number.isNaN(n.date.getTime()))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

const notes = getNotes();

// Ensure public directory exists
mkdirSync(PUBLIC_DIR, { recursive: true });

// ── copy attachments to public/media/notes ──────────────────────────────────────
// Attachments are referenced by /note/$id.md files via /media/notes/$file URLs.
const MEDIA_NOTES_DIR = join(PUBLIC_DIR, "media", "notes");
mkdirSync(MEDIA_NOTES_DIR, { recursive: true });
let attachmentsCopied = 0;
for (const [file] of ATTACHMENTS_CACHE) {
  copyFileSync(join(ATTACHMENTS_DIR, file), join(MEDIA_NOTES_DIR, file));
  attachmentsCopied++;
}
console.log(`  ✓ attachments copied to public/media/notes (${attachmentsCopied} files)`);


console.log("Generating static files...");

// ── robots.txt ──────────────────────────────────────────────────────────────
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml

# LLM and AI agent resources
# llms.txt: ${SITE_URL}/llms.txt
# llms-full.txt: ${SITE_URL}/llms-full.txt
`;

writeFileSync(join(PUBLIC_DIR, "robots.txt"), robotsTxt, "utf-8");
console.log("  ✓ robots.txt");

// ── rss.xml ──────────────────────────────────────────────────────────────────
const posts = (
  getAllPosts(["slug", "title", "excerpt", "date"], 50) as Post[]
).map((p) => ({ ...p, slug: p.slug.replace(/\.html$/, "") }));

const feed = new RSS({
  title: "Tôi là Duyệt",
  description: "Sr. Data Engineer. Rustacean at night",
  feed_url: `${SITE_URL}/rss.xml`,
  site_url: SITE_URL,
});

for (const post of posts) {
  feed.item({
    title: post.title || "",
    description: post.excerpt || "",
    url: `${SITE_URL}${post.slug}`,
    date: post.date,
  });
}

writeFileSync(join(PUBLIC_DIR, "rss.xml"), feed.xml({ indent: true }), "utf-8");
console.log("  ✓ rss.xml");

// ── llms.txt ──────────────────────────────────────────────────────────────────
const allPosts = (
  getAllPosts(
    ["slug", "title", "date", "category", "tags", "excerpt"],
    100000
  ) as Post[]
).map((p) => ({ ...p, slug: p.slug.replace(/\.html$/, "") }));

const llmsContent = `# Duyet Le - Technical Blog

A comprehensive collection of technical blog posts covering Data Engineering, Software Engineering, and Technology insights from Duyet Le.

## Contact
- Author: Duyet Le
- Email: me@duyet.net
- Website: https://duyet.net
- GitHub: https://github.com/duyet
- LinkedIn: https://linkedin.com/in/duyet
- Blog: ${SITE_URL}

## About This Blog

${allPosts.length}+ technical articles covering topics including:
- Data Engineering & Big Data
- Apache Spark, ClickHouse, Apache Airflow
- Cloud Computing (AWS, GCP, Azure)
- Kubernetes & DevOps
- Programming (Python, Rust, JavaScript/TypeScript)
- Machine Learning & AI
- Software Engineering Best Practices

Articles span from ${new Date(allPosts[allPosts.length - 1]?.date).getFullYear()} to ${new Date(allPosts[0]?.date).getFullYear()}, documenting the evolution of modern data engineering and software development practices.

## Recent Posts

${allPosts
  .slice(0, 20)
  .map((post: Post) => {
    const url = `${SITE_URL}${post.slug}`;
    const date = isoDate(post.date);
    const tags = post.tags?.join(", ") || "";

    return `### [${post.title}](${url})
- **Date**: ${date}
- **Category**: ${post.category}
- **Tags**: ${tags}
- **URL**: ${url}
${post.excerpt ? `- **Description**: ${post.excerpt}` : ""}
`;
  })
  .join("\n")}

## All Blog Posts by Year

${Object.entries(
  allPosts.reduce((acc: Record<string, Post[]>, post: Post) => {
    const year = new Date(post.date).getFullYear().toString();
    if (!acc[year]) acc[year] = [];
    acc[year].push(post);
    return acc;
  }, {})
)
  .sort(([a], [b]) => Number.parseInt(b, 10) - Number.parseInt(a, 10))
  .map(([year, yearPosts]) => {
    return `### ${year} (${yearPosts.length} posts)

${yearPosts
  .map((post: Post) => {
    const url = `${SITE_URL}${post.slug}`;
    const date = isoDate(post.date);
    return `- [${post.title}](${url}) - ${date}`;
  })
  .join("\n")}
`;
  })
  .join("\n")}

## Quick Notes

Short-form thoughts and notes. Full list: ${SITE_URL}/notes

${notes
  .map((note) => {
    const date = isoDate(note.date);
    const url = `${SITE_URL}/note/${note.id}`;
    return `### [${note.title || note.id}](${url})
- **Date**: ${date}
- **URL**: ${url}
- **Markdown**: ${url}.md
${note.excerpt ? `- **Description**: ${note.excerpt}` : ""}`;
  })
  .join("\n")}

---

**Blog Statistics:**
- Total Posts: ${allPosts.length}
- Years Active: ${new Date(allPosts[allPosts.length - 1]?.date).getFullYear()}-${new Date(allPosts[0]?.date).getFullYear()}
- Categories: ${Array.from(new Set(allPosts.map((p) => p.category))).length}
- Tags: ${Array.from(new Set(allPosts.flatMap((p) => p.tags || []))).length}

Generated from: ${SITE_URL}
`;

writeFileSync(join(PUBLIC_DIR, "llms.txt"), llmsContent, "utf-8");
console.log("  ✓ llms.txt");

// ── llms-full.txt ─────────────────────────────────────────────────────────────
const fullPosts = (
  getAllPosts(
    ["slug", "title", "date", "category", "tags", "content"],
    100000
  ) as Post[]
).map((p) => ({ ...p, slug: p.slug.replace(/\.html$/, "") }));

const llmsFullContent = `# Duyet Le - Technical Blog (Full Content)

> This file contains the full markdown content of all ${fullPosts.length} blog posts.
> For a summary index, see ${SITE_URL}/llms.txt

---

${fullPosts
  .map((post: Post) => {
    const url = `${SITE_URL}${post.slug}`;
    const date = isoDate(post.date);
    const tags = post.tags?.join(", ") || "";

    return `# ${(post.title || "").replace(/\n/g, " ")}

- **URL**: ${url}
- **Date**: ${date}
- **Category**: ${post.category}
- **Tags**: ${tags}

${post.content || ""}

---`;
  })
  .join("\n\n")}

${notes
  .map((note) => {
    const url = `${SITE_URL}/note/${note.id}`;
    const date = isoDate(note.date);
    return `# ${(note.title || note.id).replace(/\n/g, " ")}

- **URL**: ${url}
- **Date**: ${date}

${note.body}

---`;
  })
  .join("\n\n")}
`;

writeFileSync(join(PUBLIC_DIR, "llms-full.txt"), llmsFullContent, "utf-8");
console.log("  ✓ llms-full.txt");

// ── individual .md files ─────────────────────────────────────────────────────
// Generate plain markdown files at /{year}/{month}/{slug}.md paths so that
// e.g. /2026/02/claws.md serves raw markdown instead of the SPA shell.
let mdWritten = 0;
for (const post of fullPosts) {
  const slug = post.slug.replace(/^\//, "");
  const mdDir = join(PUBLIC_DIR, dirname(slug));
  mkdirSync(mdDir, { recursive: true });
  const frontmatter = [
    "---",
    `title: "${(post.title || "").replace(/"/g, '\\"')}"`,
    `date: ${isoDate(post.date)}`,
    `category: ${post.category || ""}`,
    `tags: [${(post.tags || []).join(", ")}]`,
    `url: ${SITE_URL}${post.slug}`,
    "---",
  ].join("\n");
  writeFileSync(
    join(PUBLIC_DIR, `${slug}.md`),
    `${frontmatter}\n\n${post.content || ""}`,
    "utf-8"
  );
  mdWritten++;
}
console.log(`  ✓ individual .md files (${mdWritten} posts)`);

// ── individual note .md files ─────────────────────────────────────────────────
// Serve raw markdown for notes at /note/{slug}.md (e.g.
// /note/coding-agents-that-talk.md) alongside the SPA-rendered /note/{slug}.
const NOTE_DIR = join(PUBLIC_DIR, "note");
mkdirSync(NOTE_DIR, { recursive: true });
let noteMdWritten = 0;
for (const note of notes) {
  const frontmatter = [
    "---",
    `title: "${(note.title || "").replace(/"/g, '\\"')}"`,
    `date: ${isoDate(note.date)}`,
    `url: ${SITE_URL}/note/${note.id}`,
    "---",
  ].join("\n");
  writeFileSync(
    join(NOTE_DIR, `${note.id}.md`),
    `${frontmatter}\n\n${note.body}\n`,
    "utf-8"
  );
  noteMdWritten++;
}
console.log(`  ✓ individual note .md files (${noteMdWritten} notes)`);

// ── sitemap.xml ───────────────────────────────────────────────────────────────
const sitemapPosts = (getAllPosts(["slug", "date"], 100000) as Post[]).map(
  (p) => ({ ...p, slug: p.slug.replace(/\.html$/, "") })
);
const categories = Object.keys(getAllCategories());
// Listing pages change when a post does, not on every build.
const latestPost = isoDate(
  new Date(Math.max(...sitemapPosts.map((p) => +new Date(p.date))))
);

const enIndexPath = join(PUBLIC_DIR, "posts-en.json");
const enSlugs = existsSync(enIndexPath)
  ? (JSON.parse(readFileSync(enIndexPath, "utf-8")) as string[])
  : [];
const postBySlug = new Map(sitemapPosts.map((post) => [post.slug, post]));
const englishSitemap = enSlugs
  .map((slug) => {
    const post = postBySlug.get(slug);
    const lastmod = post ? isoDate(post.date) : today();
    return `  <url>
    <loc>${SITE_URL}/en${slug}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`;
  })
  .join("\n");

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPosts
  .map(
    (post: Post) => `  <url>
    <loc>${SITE_URL}${post.slug}</loc>
    <lastmod>${isoDate(post.date)}</lastmod>
  </url>`
  )
  .join("\n")}
${englishSitemap}
${categories
  .map(
    (category) => `  <url>
    <loc>${SITE_URL}/category/${getSlug(category)}</loc>
    <lastmod>${latestPost}</lastmod>
  </url>`
  )
  .join("\n")}
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${latestPost}</lastmod>
  </url>
  <url>
    <loc>${SITE_URL}/feed</loc>
    <lastmod>${latestPost}</lastmod>
  </url>
  <url>
    <loc>${SITE_URL}/categories</loc>
    <lastmod>${latestPost}</lastmod>
  </url>
  <url>
    <loc>${SITE_URL}/tags</loc>
    <lastmod>${latestPost}</lastmod>
  </url>
  <url>
    <loc>${SITE_URL}/archives</loc>
    <lastmod>${latestPost}</lastmod>
  </url>
  <url>
    <loc>${SITE_URL}/featured</loc>
    <lastmod>${latestPost}</lastmod>
  </url>
  <url>
    <loc>${SITE_URL}/series</loc>
    <lastmod>${latestPost}</lastmod>
  </url>
  <url>
    <loc>${SITE_URL}/notes</loc>
    <lastmod>${notes[0] ? isoDate(notes[0].date) : latestPost}</lastmod>
  </url>
${notes
  .map(
    (note) => `  <url>
    <loc>${SITE_URL}/note/${note.id}</loc>
    <lastmod>${isoDate(note.date)}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>
`;

writeFileSync(join(PUBLIC_DIR, "sitemap.xml"), sitemapXml, "utf-8");
console.log("  ✓ sitemap.xml");

// ── ping.json ─────────────────────────────────────────────────────────────────
writeFileSync(
  join(PUBLIC_DIR, "ping.json"),
  JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }),
  "utf-8"
);
console.log("  ✓ ping.json");

// ── notes-data.json ────────────────────────────────────────────────────────
const notesData = notes.map((n) => ({
  id: n.id,
  title: n.title || n.id,
  date: isoDate(n.date),
  excerpt: n.excerpt,
}));
writeFileSync(
  join(PUBLIC_DIR, "notes-data.json"),
  JSON.stringify(notesData, null, 2),
  "utf-8"
);
console.log(`  ✓ notes-data.json (${notesData.length} notes)`);

console.log("Static file generation complete.");
