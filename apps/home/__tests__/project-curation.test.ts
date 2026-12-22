import { describe, expect, test } from "vitest";
import { apps } from "../src/data/projects";

/**
 * The homepage picks its projects from a hardcoded list, `FEATURED`, resolved
 * against `apps` by name:
 *
 *     const byName = new Map(apps.map((a) => [a.name, a]));
 *     const featuredProjects = FEATURED.map(({ name }) => {
 *       const item = byName.get(name);
 *       return item ? { item } : null;      // <- silently dropped
 *     }).filter(Boolean);
 *
 * So renaming a project in `data/projects.ts` — or a typo in a name here —
 * **removes it from the homepage with no error anywhere**. The section just
 * renders one card fewer. This test is the only thing standing between a rename
 * and a silently shorter page.
 *
 * The list is read out of the route source rather than exported,
 * because exporting it just to test it would widen the module's surface for
 * no runtime benefit, and the failure mode being guarded against is a *source*
 * drift, not a runtime one.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const routeSource = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../src/routes/index.tsx"),
  "utf8"
);

/** The body of a named top-level const, up to the next one. */
function constBlock(constName: string): string {
  const start = routeSource.indexOf(`const ${constName}`);
  if (start === -1) throw new Error(`${constName} not found in index.tsx`);

  const rest = routeSource.slice(start + 1);
  const end = rest.search(/\nconst \w/);
  return end === -1 ? rest : rest.slice(0, end);
}

function namesIn(constName: string): string[] {
  return [...constBlock(constName).matchAll(/name: "([^"]+)"/g)].map(
    (m) => m[1]
  );
}

const appNames = new Set(apps.map((a) => a.name));

describe("homepage project curation", () => {
  test("the route still declares the list", () => {
    // Guards the extraction above: if the const is renamed or removed, this
    // fails loudly instead of the next tests vacuously passing on [].
    expect(namesIn("FEATURED").length).toBeGreaterThan(0);
  });

  test("every FEATURED entry resolves to a project", () => {
    const missing = namesIn("FEATURED").filter((name) => !appNames.has(name));

    // A rename in data/projects.ts lands here.
    expect(missing).toEqual([]);
  });

  test("project names are unique, since the lookup is by name", () => {
    // `new Map(apps.map((a) => [a.name, a]))` keeps the last of a duplicate
    // pair, so a duplicate name would silently pick the wrong one.
    const seen = new Set<string>();
    const dupes = apps
      .map((a) => a.name)
      .filter((name) => {
        if (seen.has(name)) return true;
        seen.add(name);
        return false;
      });

    expect(dupes).toEqual([]);
  });
});
