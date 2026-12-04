// Its own file: the MDX compile in -content.test.tsx imports the same
// stylesheet, so a module mock there cannot tell who loaded it.
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Content from "./-content";
import type { LoadedPost } from "./-types";

const katexCss = vi.hoisted(() => vi.fn());
vi.mock("katex/dist/katex.min.css", () => {
  katexCss();
  return {};
});

const base: LoadedPost = {
  slug: "/2019/10/math-test",
  title: "Math test",
  date: new Date("2019-10-01"),
  category: "dev",
  category_slug: "dev",
  tags: [],
  tags_slug: [],
  featured: false,
  content: "<p>plain</p>",
  isMDX: false,
};

describe("post body math", () => {
  it("loads the KaTeX stylesheet only when a markdown post has math", async () => {
    // Without it every formula paints twice: MathML plus unstyled KaTeX HTML.
    render(<Content post={base} />);
    expect(katexCss).not.toHaveBeenCalled();
    render(
      <Content post={{ ...base, content: '<span class="katex">x</span>' }} />,
    );
    await waitFor(() => expect(katexCss).toHaveBeenCalled());
  });
});
