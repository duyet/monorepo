import { describe, expect, it } from "vitest";
import { archiveTimeline, categoryColor } from "./archive-timeline";

describe("archiveTimeline", () => {
  const now = new Date(2026, 11, 24);

  it("keeps empty months so quiet years stay on the line", () => {
    const timeline = archiveTimeline(
      [
        { date: new Date(2015, 0, 2), category: "Git" },
        { date: new Date(2015, 0, 20), category: "Linux" },
        { date: new Date(2015, 2, 1), category: "Git" },
      ],
      now
    );

    expect(timeline.fromYear).toBe(2015);
    expect(timeline.toYear).toBe(2026);
    expect(timeline.months[0]).toMatchObject({
      year: 2015,
      month: 0,
      total: 2,
    });
    expect(timeline.months[1].total).toBe(0);
    expect(timeline.months[2].counts).toEqual({ Git: 1 });
    expect(timeline.max).toBe(2);
  });

  it("orders categories by how often they were posted", () => {
    const timeline = archiveTimeline(
      [
        { date: new Date(2020, 0, 1), category: "AI" },
        { date: new Date(2020, 1, 1), category: "Rust" },
        { date: new Date(2020, 2, 1), category: "Rust" },
      ],
      now
    );

    expect(timeline.categories.map((category) => category.name)).toEqual([
      "Rust",
      "AI",
    ]);
    expect(timeline.categories[0].color).toBe(categoryColor("Rust"));
    expect(timeline.categories[0].color).not.toBe(timeline.categories[1].color);
  });

  it("gives an unknown category a color too", () => {
    expect(categoryColor("Not a category yet")).toMatch(/^#/);
  });
});
