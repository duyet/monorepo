/**
 * Post-build: redirects short-form tag URLs to the full tag page.
 *
 * For compound slugs like "apache-airflow", `/tag/airflow` answers with a 301
 * to `/tag/apache-airflow`, so the list exists at one URL only.
 */
import {
  appendFileSync,
  existsSync,
  readdirSync,
  readFileSync,
} from "node:fs";
import { join } from "node:path";

const DIST_DIR = join(import.meta.dirname!, "..", "dist", "client");
const DIST_TAG_DIR = join(DIST_DIR, "tag");
const PUBLIC_DATA = join(import.meta.dirname!, "..", "public", "posts-data.json");

if (!existsSync(DIST_TAG_DIR)) {
  console.log("  skipping tag aliases (no dist/client/tag)");
  process.exit(0);
}

const posts = JSON.parse(readFileSync(PUBLIC_DATA, "utf-8")) as Array<{
  tags_slug?: string[];
}>;
const existingTags = new Set(
  readdirSync(DIST_TAG_DIR).map((file) => file.replace(/\.html$/, ""))
);

// Build alias map: lastSegment → fullSlug (only if alias doesn't already exist)
const aliases = new Map<string, string>();
for (const post of posts) {
  for (const slug of post.tags_slug ?? []) {
    const last = slug.split("-").pop()!;
    if (
      last !== slug &&
      existingTags.has(slug) &&
      !existingTags.has(last) &&
      !aliases.has(last)
    ) {
      aliases.set(last, slug);
    }
  }
}

const rules = [...aliases].map(
  ([short, full]) => encodeURI(`/tag/${short} /tag/${full} 301`).replaceAll("%20", " ")
);
appendFileSync(
  join(DIST_DIR, "_redirects"),
  `\n# Short tag aliases\n${rules.join("\n")}\n`
);

console.log(`  ✓ tag aliases (${rules.length})`);
