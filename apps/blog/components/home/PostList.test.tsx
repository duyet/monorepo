import type { Post } from "@duyet/interfaces";
import { render } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { PARTS_SHOWN, PostList, RECENT_LIMIT } from "./PostList";

function post(): Post {
  return {
    slug: "/2026/01/some-post",
    title: "Some post",
    date: new Date("2026-01-15T00:00:00Z"),
    category: "Engineering",
    category_slug: "engineering",
    tags: [],
    tags_slug: [],
    featured: false,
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

describe("PostList rows", () => {
  test("are text only, even when the post has a thumbnail", () => {
    const { container } = renderList([
      { ...post(), thumbnail: "/media/cover.png" } as Post,
    ]);
    expect(container.textContent).toContain("Some post");
    expect(container.querySelector("img, canvas")).toBeNull();
  });
});

describe("PostList recent window", () => {
  const many = Array.from({ length: RECENT_LIMIT + 5 }, (_, i) => ({
    ...post(),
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
  const parent = { ...post(), slug: "/2026/01/series-parent" } as Post;
  const part = (n: number) =>
    ({
      ...post(),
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
    ...post(),
    slug: "/2025/12/earlier",
    title: "The earlier post",
  } as Post;
  const later = { ...post(), quote: earlier.slug } as Post;

  test("links to the post it follows up on", () => {
    const { container } = renderList([later], {
      quoted: { [earlier.slug]: earlier },
    });
    const card = container.querySelector("[data-slot=post-quote]");
    expect(card?.textContent).toContain("Follows up on");
    expect(card?.textContent).toContain("The earlier post");
  });

  test("shows no link for a post that quotes nothing", () => {
    const { container } = renderList([post()], {
      quoted: { [earlier.slug]: earlier },
    });
    expect(container.querySelector("[data-slot=post-quote]")).toBeNull();
  });
});
