import { existsSync } from "node:fs";
import { join } from "node:path";
import { PATTERNS } from "@duyet/components/art/engine";
import { describe, expect, it } from "vitest";
import { PROJECT_ART } from "../src/data/project-art";
import { apps } from "../src/data/projects";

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
});
