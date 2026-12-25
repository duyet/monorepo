import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PostHero } from "./-post-hero";
import type { LoadedPost } from "./-types";

const post: LoadedPost = {
  slug: "2026/08/hero-test",
  title: "Hero test",
  date: new Date("2026-08-01"),
  category: "dev",
  category_slug: "dev",
  tags: [],
  tags_slug: [],
  featured: false,
  thumbnail: "/media/hero.png",
  readingTime: 3,
};

describe("PostHero", () => {
  it("reserves width and height on the hero image", () => {
    const { container } = render(<PostHero post={post} />);
    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("width")).toBe("1024");
    expect(img?.getAttribute("height")).toBe("576");
    expect(img?.className).toContain("w-full");
  });

  it("shows a plate when the post has no thumbnail, and art for a dead one", () => {
    const none = render(
      <PostHero post={{ ...post, thumbnail: undefined }} />
    ).container;
    expect(none.querySelector("img")?.getAttribute("src")).toMatch(
      /^\/covers\/plates\/.+\.lead\.webp$/
    );
    const dead = render(<PostHero post={post} />).container;
    // The original fails first, then its small copy.
    fireEvent.error(dead.querySelector("img") as HTMLImageElement);
    fireEvent.error(dead.querySelector("img") as HTMLImageElement);
    expect(dead.querySelector("img")).toBeNull();
    expect(dead.querySelector("canvas")).not.toBeNull();
  });

  it("renders a looping muted video instead of an image when post.video is set", () => {
    const { container } = render(
      <PostHero post={{ ...post, video: "/media/hero.mp4" }} />
    );
    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video?.getAttribute("src")).toBe("/media/hero.mp4");
    expect(video?.getAttribute("poster")).toBe("/media/hero.png");
    expect(video?.hasAttribute("autoplay")).toBe(true);
    expect(video?.hasAttribute("loop")).toBe(true);
    expect(video?.hasAttribute("playsinline")).toBe(true);
    expect((video as HTMLVideoElement | null)?.muted).toBe(true);
    expect(video?.className).toContain("w-full");
    expect(container.querySelector("img")).toBeNull();
  });

  it("puts Hacker News and X behind one Comment menu", () => {
    const { getByRole, queryByRole } = render(
      <PostHero
        post={{
          ...post,
          hackerNews: "https://news.ycombinator.com/item?id=49869107",
          x: "https://x.com/search?q=post",
        }}
      />
    );
    expect(queryByRole("menuitem")).toBeNull();
    fireEvent.click(getByRole("button", { name: "Comment" }));
    expect(
      getByRole("menuitem", { name: "Hacker News ↗" }).getAttribute("href")
    ).toBe("https://news.ycombinator.com/item?id=49869107");
    expect(getByRole("menuitem", { name: "X ↗" }).getAttribute("href")).toBe(
      "https://x.com/search?q=post"
    );
  });

  it("keeps a single comment destination as a link", () => {
    const { getByText, queryByRole } = render(
      <PostHero
        post={{
          ...post,
          x: "https://x.com/search?q=post",
        }}
      />
    );
    expect(queryByRole("button", { name: "Comment" })).toBeNull();
    expect(getByText("Comment on X ↗").getAttribute("href")).toBe(
      "https://x.com/search?q=post"
    );
  });

  it("omits the comment menu when neither link is set", () => {
    const { queryByRole, queryByText } = render(<PostHero post={post} />);
    expect(queryByRole("button", { name: "Comment" })).toBeNull();
    expect(queryByText("Comment on HN ↗")).toBeNull();
    expect(queryByText("Comment on X ↗")).toBeNull();
  });

  it("does not show a reading time", () => {
    const { queryByText } = render(<PostHero post={post} />);
    expect(queryByText(/min read/)).toBeNull();
  });

  it("centers the title at the page size and leaves updates to the changelog", () => {
    const { container, queryByText } = render(
      <PostHero
        post={{
          ...post,
          title: "I am building anyrouter.dev",
          changelog: [
            {
              date: "2026-09",
              note: "duyetbot is now an instance of Grok Bot",
            },
          ],
        }}
      />
    );
    const title = container.querySelector("h1");
    expect(title?.textContent).toBe("I am building anyrouter.dev");
    expect(title?.className).toContain("text-left");
    expect(title?.className).toContain("min-[45rem]:text-center");
    expect(title?.className).toContain("1.75rem");
    expect(title?.className).not.toContain("52rem");
    expect(queryByText(/updated/i)).toBeNull();
    const meta = title?.nextElementSibling;
    expect(meta?.textContent).toContain("Aug 1, 2026");
    expect(meta?.textContent).toContain("dev");
    expect(meta?.textContent).toContain("Subscribe");
    expect(meta?.className).toContain("min-[45rem]:justify-center");
  });

  it("hides the language switch until an English version exists", () => {
    const hidden = render(<PostHero post={post} />);
    expect(hidden.queryByText("English")).toBeNull();

    const shown = render(<PostHero post={post} hasEnglish />);
    expect(shown.getByText("Tiếng Việt").getAttribute("aria-current")).toBe(
      "true"
    );
    expect(shown.getByText("English").getAttribute("href")).toBe(
      "/en/2026/08/hero-test/"
    );
  });
});
