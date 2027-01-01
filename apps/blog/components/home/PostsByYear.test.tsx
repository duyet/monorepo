import type { Post } from "@duyet/interfaces";
import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { postListDate, PostsByYear } from "./PostsByYear";

function post(date: string, title: string): Post {
  const year = date.slice(0, 4);
  const month = date.slice(5, 7);
  return {
    slug: `/${year}/${month}/${title.toLowerCase().replace(/\s+/g, "-")}`,
    title,
    date: new Date(`${date}T00:00:00Z`),
    category: "Linux",
    category_slug: "linux",
    tags: [],
    tags_slug: [],
    featured: false,
  };
}

describe("postListDate", () => {
  const now = new Date(2026, 11, 24);

  test("omits the year for a post from the current year", () => {
    expect(postListDate(new Date(2026, 2, 4), now)).toBe("04 Mar");
  });

  test("includes the year when the post is from another year", () => {
    expect(postListDate(new Date(2015, 1, 15), now)).toBe("15 Feb 2015");
  });
});

describe("PostsByYear dates", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 24), toFake: ["Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test("shows the year on older rows and not on the current year", () => {
    const { getByText } = render(
      <PostsByYear
        postsByYear={{
          2026: [post("2026-03-04", "Current")],
          2015: [post("2015-02-15", "Old")],
        }}
      />
    );

    expect(getByText("04 Mar").textContent).toBe("04 Mar");
    expect(getByText("15 Feb 2015").textContent).toBe("15 Feb 2015");
  });
});
