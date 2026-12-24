import type { Post } from "@duyet/interfaces";
import { fireEvent, render } from "@testing-library/react";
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
  const withCover = (thumbnail?: string) =>
    renderList([{ ...post(), thumbnail } as Post]).container;

  test("show the post's own cover, in a size made for the list", () => {
    const img = withCover("/media/2026/cover.png").querySelector("img");
    expect(img?.getAttribute("src")).toMatch(/^\/covers\/2026\/cover\.png\./);
    const remote = withCover("https://i.imgur.com/a.png").querySelector("img");
    expect(remote?.getAttribute("src")).toBe("https://i.imgur.com/a.png");
  });

  test("show the plate when the post has no cover", () => {
    const container = withCover();
    expect(container.querySelector("img")?.getAttribute("src")).toMatch(
      /^\/covers\/plates\/.+\.lead\.webp$/
    );
  });

  test("draw art when the cover does not load", () => {
    const container = withCover("https://gone.example/a.png");
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("canvas")).not.toBeNull();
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
    const { getAllByText } = renderList(many, { totalPosts: 309 });
    expect(getAllByText(/All 309 posts/).length).toBeGreaterThan(0);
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
    date: new Date("2025-12-01"),
    excerpt: "What I said back then.",
  } as Post;
  const later = { ...post(), quote: earlier.slug } as Post;

  test("links to the post it follows up on", () => {
    const { container } = renderList([later], {
      quoted: { [earlier.slug]: earlier },
    });
    const card = container.querySelector("[data-slot=post-quote]");
    expect(card?.textContent).toContain("Follows up on");
    expect(card?.querySelector("cite")?.textContent).toBe("The earlier post");
    expect(card?.querySelector("q")?.textContent).toBe(
      "What I said back then."
    );
    expect(card?.textContent).toMatch(/earlier$/);
    expect(card?.getAttribute("href")).toContain(earlier.slug);
  });

  test("shows no link for a post that quotes nothing", () => {
    const { container } = renderList([post()], {
      quoted: { [earlier.slug]: earlier },
    });
    expect(container.querySelector("[data-slot=post-quote]")).toBeNull();
  });
});
