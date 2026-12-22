import { existsSync } from "node:fs";
import { join } from "node:path";
import { PATTERNS } from "@duyet/components/art/engine";
import { describe, expect, it } from "vitest";
import { PROJECT_ART } from "../src/data/project-art";
import { apps } from "../src/data/projects";
import { stillUrl } from "../src/lib/stills";

describe("project art", () => {
  it("has a thumbnail for every project, and none left over", () => {
    expect(Object.keys(PROJECT_ART).sort()).toEqual(
      apps.map((app) => app.name).sort()
    );
  });

  it("uses logos that exist and patterns the engine can draw", () => {
    for (const [name, { logo, art }] of Object.entries(PROJECT_ART)) {
      const file = join(import.meta.dirname, "../public/logos", logo);
      expect(existsSync(file), `${name}: ${logo}`).toBe(true);
      expect(Object.keys(PATTERNS[art.pattern].variants)).toContain(
        art.variant
      );
      expect(art.base, name).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("has a ready picture of every thumbnail: run `pnpm run art:stills`", () => {
    const has = (url: string) =>
      existsSync(join(import.meta.dirname, "../public", url));
    for (const [name, { art }] of Object.entries(PROJECT_ART)) {
      expect(has(stillUrl(art, "row")), name).toBe(true);
    }
    expect(has(stillUrl(PROJECT_ART.AnyRouter.art, "panel"))).toBe(true);
  });
});
