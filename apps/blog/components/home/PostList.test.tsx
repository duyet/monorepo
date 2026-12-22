import type { Post } from "@duyet/interfaces";
import { render } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { PARTS_SHOWN, PostList, RECENT_LIMIT } from "./PostList";

function post(tokenCount: number): Post {
  return {
    slug: "/2026/01/some-post",
    title: "Some post",
    date: new Date("2026-01-15T00:00:00Z"),
    category: "Engineering",
    category_slug: "engineering",
    tags: [],
    tags_slug: [],
    featured: false,
    tokenCount,
  } as Post;
}

function renderList(
  posts: Post[],
  extra: {
    childrenByParent?: Record<string, Post[]>;
    quoted?: Record<string, Post>;
    totalPosts?: number;
  } = {}
) {
  return render(
    <PostList
      filteredPosts={posts}
      childrenByParent={extra.childrenByParent ?? {}}
      quoted={extra.quoted}
      activeCategory="All"
      categories={[{ name: "All", count: posts.length }]}
      setActiveCategory={() => {}}
      totalPosts={extra.totalPosts ?? posts.length}
    />
  );
}

// Covers the migration off the inline lowercase-k ternary onto the shared
// @duyet/libs helper. The blog token pill is the public surface that the
// consolidation must leave byte-identical, so it is pinned here.
describe("PostList token formatting", () => {
  test("renders a sub-1000 token count unformatted", () => {
    const { container } = renderList([post(999)]);
    expect(container.textContent).toContain("999 tok");
  });

  test("renders 1,500 tokens as 1.5k", () => {
    const { container } = renderList([post(1500)]);
    expect(container.textContent).toContain("1.5k tok");
  });

  test("renders 2,300,000 tokens with the m tier", () => {
    const { container } = renderList([post(2_300_000)]);
    expect(container.textContent).toContain("2.3m tok");
  });

  test("falls back to readingTime * 200 when tokenCount is missing", () => {
    const withoutTokens = {
      ...post(0),
      tokenCount: undefined,
      readingTime: 6,
    } as unknown as Post;
    // 6 reading minutes * 200 = 1200 -> "1.2k tok"
    const { container } = renderList([withoutTokens]);
    expect(container.textContent).toContain("1.2k tok");
  });
});

describe("PostList recent window", () => {
  const many = Array.from({ length: RECENT_LIMIT + 5 }, (_, i) => ({
    ...post(1000),
    slug: `/2026/01/post-${i}`,
    title: `Post number ${i}`,
  })) as Post[];

  test("renders at most RECENT_LIMIT rows", () => {
    const { container } = renderList(many);
    const rows = Array.from(container.querySelectorAll("a")).filter((a) =>
      a.textContent?.includes("Post number")
    );
    expect(rows).toHaveLength(RECENT_LIMIT);
  });

  test("the archive link carries the total, not the window size", () => {
    const { getByText } = renderList(many, { totalPosts: 309 });
    expect(getByText(/All 309 posts/)).toBeTruthy();
  });
});

describe("PostList nested posts", () => {
  const parent = { ...post(1000), slug: "/2026/01/series-parent" } as Post;
  const part = (n: number) =>
    ({
      ...post(1000),
      slug: `/2026/01/series-parent/part-${n}`,
      title: `Part ${n}`,
    }) as Post;
  const renderParts = (count: number) =>
    renderList([parent], {
      childrenByParent: {
        [parent.slug]: Array.from({ length: count }, (_, i) => part(i + 1)),
      },
    });

  test("shows the first parts in view and folds the rest", () => {
    const { container, getByText } = renderParts(PARTS_SHOWN + 2);
    const details = container.querySelector("details");
    expect(getByText("Part 1").closest("details")).toBeNull();
    expect(details?.open).toBe(false);
    expect(details?.textContent).toContain("2 more parts");
    expect(details?.textContent).toContain(`Part ${PARTS_SHOWN + 1}`);
  });

  test("has nothing to fold when every part fits", () => {
    const { container } = renderParts(PARTS_SHOWN);
    expect(container.querySelector("details")).toBeNull();
  });
});

describe("PostList quote posts", () => {
  const earlier = {
    ...post(1000),
    slug: "/2025/12/earlier",
    title: "The earlier post",
  } as Post;
  const later = { ...post(1000), quote: earlier.slug } as Post;

  test("embeds the post it follows up on", () => {
    const { container } = renderList([later], {
      quoted: { [earlier.slug]: earlier },
    });
    const card = container.querySelector("[data-slot=post-quote]");
    expect(card?.textContent).toContain("Follows up on");
    expect(card?.textContent).toContain("The earlier post");
  });

  test("shows no card for a post that quotes nothing", () => {
    const { container } = renderList([post(1000)], {
      quoted: { [earlier.slug]: earlier },
    });
    expect(container.querySelector("[data-slot=post-quote]")).toBeNull();
  });
});
