import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { hasPostFolder } from "../scripts/post-folder";
import type { LoadedPost } from "../src/routes/$year/$month/-types";
import { postDesign } from "./index";

const post: LoadedPost = {
  slug: "2026/12/design-test",
  title: "Design test",
  date: new Date("2026-12-25"),
  category: "AI",
  category_slug: "ai",
  tags: [],
  tags_slug: [],
  featured: false,
  thumbnail: "/media/cover.png",
  design: "anyrouter-2026",
};

describe("post designs", () => {
  it("opens AnyRouter 2026 with the picture as its only title, then the metadata", () => {
    const Header = postDesign(post.design)?.Header;
    if (!Header) throw new Error("the design has no Header");
    const { container } = render(<Header post={post} />);

    const titles = container.querySelectorAll("h1");
    expect(titles).toHaveLength(1);
    // The title is drawn in the picture. Printed text would show it twice.
    expect(container.textContent).not.toContain(post.title);
    const img = titles[0].querySelector("img");
    expect(img?.getAttribute("alt")).toBe(post.title);
    expect(img?.getAttribute("src")).toBe(post.thumbnail);
    expect(img?.getAttribute("width")).toBe("1200");
    expect(img?.getAttribute("height")).toBe("630");

    const meta = titles[0].nextElementSibling;
    expect(meta?.textContent).toContain("Dec 25, 2026");
    expect(meta?.textContent).toContain("Subscribe");
  });

  it("has no design for a post without one", () => {
    expect(postDesign(undefined)).toBeUndefined();
  });

  it("lets the build tell a real design from an unknown one", () => {
    expect(hasPostFolder(import.meta.dirname, "anyrouter-2026")).toBe(true);
    expect(hasPostFolder(import.meta.dirname, "no-such-design")).toBe(false);
    // Not a plain folder name, though the path exists.
    expect(
      hasPostFolder(join(import.meta.dirname, "x"), "../anyrouter-2026")
    ).toBe(false);
  });
});
