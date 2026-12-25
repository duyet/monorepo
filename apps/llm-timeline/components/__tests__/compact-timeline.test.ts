import { describe, expect, it } from "vitest";
import type { Model } from "../../lib/types";
import { buildTimelineEntries, formatTimelineDate } from "../CompactTimeline";

function model(partial: Pick<Model, "name" | "date" | "org">): Model {
  return {
    params: null,
    type: "model",
    license: "open",
    desc: "",
    ...partial,
  };
}

describe("buildTimelineEntries", () => {
  it("groups newest year first and counts the models in it", () => {
    const entries = buildTimelineEntries([
      model({ name: "Older", date: "2024-01-02", org: "A" }),
      model({ name: "Newer", date: "2025-06-01", org: "B" }),
      model({ name: "Also new", date: "2025-03-01", org: "B" }),
    ]);

    expect(entries.map((entry) => entry.key)).toEqual([
      "year-2025",
      "B-2025-06-01-Newer",
      "B-2025-03-01-Also new",
      "year-2024",
      "A-2024-01-02-Older",
    ]);
    expect(entries[0]).toMatchObject({ kind: "year", year: 2025, count: 2 });
  });
});

describe("formatTimelineDate", () => {
  it("drops a missing day and keeps a real one", () => {
    expect(formatTimelineDate("2025-12-09")).toBe("Dec 9");
    expect(formatTimelineDate("2025-12")).toBe("Dec");
  });
});
