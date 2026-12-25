import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { categoryColor } from "@/lib/archive-timeline";
import { ArchiveTimeline } from "./ArchiveTimeline";

describe("ArchiveTimeline", () => {
  it("draws one column per month and a swatch per category", () => {
    const { container, getByText, getByRole } = render(
      <ArchiveTimeline
        now={new Date(2015, 2, 1)}
        posts={[
          { date: new Date(2015, 0, 4), category: "Git" },
          { date: new Date(2015, 0, 18), category: "Linux" },
          { date: new Date(2015, 2, 1), category: "Git" },
        ]}
      />
    );

    const columns = container.querySelector("[role=img]")?.children ?? [];
    expect(columns).toHaveLength(3);
    expect(columns[1].querySelector("[role=tooltip]")).not.toBeNull();
    expect(columns[1].textContent).toContain("No posts");
    expect(columns[0].textContent).toContain("Git");
    expect(getByText("2015")).toBeTruthy();
    expect(container.querySelector("ul")).toBeNull();
    const git = container.querySelector(`[style*="${categoryColor("Git")}"]`);
    expect(git).not.toBeNull();
    expect(getByRole("img", { name: "Posts in 2015" })).toBeTruthy();
    expect(container.querySelector("[role=img]")?.className).toContain("h-12");
  });
});
