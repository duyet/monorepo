/**
 * Postbuild: set each sitemap <lastmod> to the date of the last commit that
 * touched that page's content sources.
 *
 * Search crawlers (Cloudflare AI Search in sitemap mode) re-crawl a page when
 * its lastmod changes, so it must never be the build date. In a shallow clone
 * git cannot date files, so the committed dates in public/sitemap.xml stay.
 *
 * `tsx scripts/generate-sitemap.ts` rewrites dist/client/sitemap.xml.
 * `tsx scripts/generate-sitemap.ts public/sitemap.xml` refreshes that fallback.
 */

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const PRODUCT_PAGE = ["src/routes/p/$project.tsx"];

/** Content sources per URL path, relative to apps/home. Skip shared styling. */
export const PAGE_SOURCES: Record<string, string[]> = {
  "/": [
    "src/routes/index.tsx",
    "src/components/HomeHero.tsx",
    "src/components/IntroStory.tsx",
    "src/components/BlogTeaser.tsx",
    "src/components/SelectedWorkShowcase.tsx",
    "src/components/KeyboardFeatures.tsx",
    "src/data/projects.ts",
    "../blog/_posts",
    "../blog/_shortforms",
  ],
  "/about": [
    "src/routes/about.tsx",
    "src/components/about",
    "src/components/IntroStory.tsx",
  ],
  "/fossil": ["src/routes/fossil.tsx"],
  "/ls": [
    "src/routes/ls.tsx",
    "app/config/urls.ts",
    "app/config/categories.ts",
    "src/components/UrlsList.tsx",
    "src/components/urls",
  ],
  "/projects": [
    "src/routes/projects.tsx",
    "src/components.projects",
    "src/data/projects.ts",
  ],
  "/cartrack": ["src/routes/cartrack.tsx"],
  "/about-duyetbot": [
    "src/routes/about-duyetbot.tsx",
    "src/components/duyetbot",
  ],
  "/developers": ["src/routes/developers.tsx"],
  "/contact": ["src/routes/contact.tsx"],
  "/privacy": ["src/routes/privacy.tsx"],
  "/brand": [
    "src/routes/brand.tsx",
    "../../packages/components/brand/duyet-logo.ts",
  ],
  "/p/anyrouter": PRODUCT_PAGE,
  "/p/chm": PRODUCT_PAGE,
  "/p/stamp": PRODUCT_PAGE,
};

export function withLastmod(
  xml: string,
  dateFor: (path: string) => string
): string {
  return xml.replace(/<url>[\s\S]*?<\/url>/g, (block) => {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!loc) throw new Error(`sitemap <url> without <loc>: ${block}`);
    const lastmod = `<lastmod>${dateFor(new URL(loc).pathname)}</lastmod>`;
    return block.includes("<lastmod>")
      ? block.replace(/<lastmod>[^<]*<\/lastmod>/, lastmod)
      : block.replace("</loc>", `</loc>\n    ${lastmod}`);
  });
}

function git(...args: string[]): string {
  return execFileSync("git", args, { cwd: appDir, encoding: "utf8" }).trim();
}

function lastCommitDate(path: string): string {
  const sources = PAGE_SOURCES[path];
  if (!sources) throw new Error(`no PAGE_SOURCES entry for ${path}`);
  const date = git("log", "-1", "--format=%cs", "--", ...sources);
  if (!date) throw new Error(`no commit found for ${path}`);
  return date;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = resolve(appDir, process.argv[2] ?? "dist/client/sitemap.xml");
  if (git("rev-parse", "--is-shallow-repository") === "true") {
    console.warn("sitemap: shallow clone, keeping the committed lastmod dates");
  } else {
    const xml = readFileSync(file, "utf8");
    writeFileSync(file, withLastmod(xml, lastCommitDate));
    console.log(`sitemap: lastmod set from git history in ${file}`);
  }
}
