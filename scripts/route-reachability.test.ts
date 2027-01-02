import { describe, expect, test } from "vitest";
import { analyzeApp, POSITIVE_CONTROLS } from "./route-reachability";

/**
 * Turns the reachability report into a gate.
 *
 * `route-reachability.ts` *reports* which source files no entry point can reach.
 * That is useful and easy to ignore, which is why the finding it produced — ~6,300
 * dead lines — took four separate passes to act on. This asserts the set does not
 * **grow**: any new unreachable file fails, and cleaning one up lets the recorded
 * list shrink.
 *
 * ## Why a subset check rather than an exact match
 *
 * An exact match would fail on every legitimate cleanup, and the fix would be to
 * update the list — which is the same friction as before with extra ceremony.
 * A subset check only fails when the set gets *worse*, which is the direction
 * worth blocking.
 *
 * ## The blind spot this cannot cover
 *
 * `photos/__tests__/test-fixtures.ts` is test-only. The walk follows production
 * source, so a file that exists solely to feed a test looks dead by construction.
 * It is recorded below as a known blind spot rather than worked around, because
 * working around it would need a second graph over test files and the honest
 * answer is that "reachable only from a test" is a different question from
 * "unreachable".
 *
 * ## If this test fails
 *
 * A new file was added that nothing imports. Either it is dead — delete it, and
 * record any of its test files in `KNOWN_UNREACHABLE` with a reason — or it is
 * live and something the walk cannot see is missing. Check the entry points in
 * `ROOT_PATTERNS` in `route-reachability.ts` before assuming the first: a live
 * module loaded by filename convention (as TanStack Start loads `entry-client.tsx`)
 * needs a root entry, not a deletion.
 */
const KNOWN_UNREACHABLE: Record<string, string> = {
  "apps/photos/__tests__/test-fixtures.ts":
    "Test-only shared fixture (the Unsplash `urls` block), imported by " +
    "ImageOptimization.test.ts and LightboxSlideshow.test.tsx. Same blind " +
    "spot as above: a production entry cannot reach a test fixture.",
  "apps/api/src/lib/clickhouse.test-fixtures.ts":
    "Test-only shared fixture (the ClickHouse `Env` block and PASSWORD), " +
    "imported by clickhouse.test.ts. **Note the " +
    "placement:** it lives under `src/lib/`, so it is nominally production " +
    "source even though nothing in production imports it. That is " +
    "deliberate — apps/api keeps its suites beside their subjects, and the " +
    "`*.test-fixtures.ts` name keeps vitest from collecting it as a suite. " +
    "The entry doubles as a tripwire: if a production file ever imports it, " +
    "the file becomes reachable, this entry goes stale, and the guard " +
    "surfaces the change.",
  "apps/api/src/lib/data-store.test-fixtures.ts":
    "Test-only fixture (an Env backed by a node:sqlite DataStore), imported " +
    "by data-store.test.ts and ai-percentage.test.ts. Same placement and " +
    "tripwire as the entry above.",
  "apps/insights/components/overview/fixture.ts":
    "Test-only loader-data fixture for the overview route's golden-render " +
    "test and for `model.test.ts`. Sits in the production component " +
    "directory for the same reason as the api entry above: it is the " +
    "component's own data, and colocating it keeps the two in step. " +
    "Tripwire applies — a production import makes it reachable and retires " +
    "this entry.",
  "apps/photos/lib/duckdb-provider.ts":
    "Local DuckDB copy of the ClickHouse gallery. Deprecated with " +
    "clickhouse.ts: the build reads Unsplash and the git list instead. " +
    "A production import makes this reachable and retires the entry.",
  "apps/photos/lib/clickhouse.ts":
    "ClickHouse client for the gallery. The snapshot is down, so " +
    "photo-provider no longer calls it. Kept for when that source is back. " +
    "A production import makes this reachable and retires the entry.",
  "apps/photos/lib/clickhouse-provider.ts":
    "ClickHouse photo query. Skipped with clickhouse.ts while that " +
    "snapshot is down, so the build cannot replace newer Unsplash photos " +
    "with the stale November copy. Wire it back and this entry goes stale.",
};

/** Apps that have at least one positive control, so the walk is validated. */
const GUARDED_APPS = Object.keys(POSITIVE_CONTROLS);

describe("route reachability guard", () => {
  for (const app of GUARDED_APPS) {
    test(`${app}: no new unreachable source`, () => {
      const report = analyzeApp(app);

      // The controls must hold, or nothing below means anything. `analyzeApp`
      // reports which ones failed rather than throwing.
      expect(
        report.brokenControls,
        `the walk for "${app}" could not find known-reachable modules, so its ` +
          `results are discarded`,
      ).toEqual([]);

      const newlyUnreachable = report.unreachable.filter(
        (file) => !(file in KNOWN_UNREACHABLE)
      );

      expect(
        newlyUnreachable,
        `newly unreachable in apps/${app}. If these are dead, delete them and ` +
          `add any orphaned test file to KNOWN_UNREACHABLE with a reason. If ` +
          `they are live, the walk is missing an entry point — check ` +
          `ROOT_PATTERNS in route-reachability.ts.`,
      ).toEqual([]);
    });
  }

  test("every recorded entry still exists, and still has a reason", () => {
    // Keeps the list honest in the other direction: a file that has since been
    // wired up or deleted should be removed from it, not left to rot as a
    // permanent exemption.
    const stale: string[] = [];

    for (const file of Object.keys(KNOWN_UNREACHABLE)) {
      try {
        const report = analyzeApp(file.split("/")[1]);
        if (!report.unreachable.includes(file)) stale.push(file);
      } catch {
        stale.push(file);
      }
    }

    expect(
      stale,
      "these are recorded as unreachable but are now reachable or gone — remove " +
        "them from KNOWN_UNREACHABLE",
    ).toEqual([]);
  });

  test("each recorded entry carries a non-trivial reason", () => {
    for (const [file, reason] of Object.entries(KNOWN_UNREACHABLE)) {
      expect(reason.length, file).toBeGreaterThan(40);
      expect(reason.trimEnd(), file).toBe(reason);
    }
  });
});
