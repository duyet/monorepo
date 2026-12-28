import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PAGE_SOURCES, withLastmod } from "../scripts/generate-sitemap";

const here = dirname(fileURLToPath(import.meta.url));
const routesDir = join(here, "../src/routes");
const sitemap = readFileSync(join(here, "../public/sitemap.xml"), "utf8");

function routeFileToPath(file: string): string | null {
  if (file === "index.tsx") return "/";
  if (file.startsWith("__") || !file.endsWith(".tsx")) return null;
  return `/${file.replace(/\.tsx$/, "")}`;
}

describe("home sitemap.xml", () => {
  it("lists every top-level indexable route", () => {
    const files = readdirSync(routesDir);
    const paths = files
      .map(routeFileToPath)
      .filter((path): path is string => path !== null);

    expect(paths).toContain("/projects");
    expect(paths).toContain("/cartrack");
    expect(paths).toContain("/about-duyetbot");
    expect(paths).toContain("/developers");
    expect(paths).toContain("/contact");
    expect(paths).toContain("/privacy");

    for (const path of paths) {
      const loc = `https://duyet.net${path === "/" ? "/" : path}`;
      expect(sitemap, `missing ${loc}`).toContain(`<loc>${loc}</loc>`);
    }
  });

  it("lists product pages", () => {
    for (const slug of ["anyrouter", "chm", "stamp"]) {
      expect(sitemap, `missing /p/${slug}`).toContain(
        `<loc>https://duyet.net/p/${slug}</loc>`
      );
    }
  });

  it("gives every URL a lastmod and existing content sources", () => {
    const blocks = sitemap.match(/<url>[\s\S]*?<\/url>/g) ?? [];
    expect(blocks.length).toBeGreaterThan(0);

    for (const block of blocks) {
      expect(block).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
      const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "";
      const sources = PAGE_SOURCES[new URL(loc).pathname];
      expect(sources, `no PAGE_SOURCES entry for ${loc}`).toBeTruthy();
      // A renamed source would silently freeze that page's lastmod.
      for (const source of sources) {
        expect(existsSync(join(here, "..", source)), source).toBe(true);
      }
    }
  });

  it("replaces and inserts lastmod per URL", () => {
    const xml = [
      "<url>\n    <loc>https://duyet.net/a</loc>\n  </url>",
      "<url>\n    <loc>https://duyet.net/b</loc>\n    <lastmod>2000-01-01</lastmod>\n  </url>",
    ].join("\n");
    const dates: Record<string, string> = {
      "/a": "2026-01-02",
      "/b": "2026-03-04",
    };

    const out = withLastmod(xml, (path) => dates[path]);

    expect(out).toContain("/a</loc>\n    <lastmod>2026-01-02</lastmod>");
    expect(out).toContain("<lastmod>2026-03-04</lastmod>");
    expect(out).not.toContain("2000-01-01");
  });
});
