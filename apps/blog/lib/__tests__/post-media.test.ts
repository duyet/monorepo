import { describe, expect, it } from "vitest";
import { layoutPostMedia } from "../post-media";

const img = (n: number) => `<img src="/${n}.png" alt="">`;
const p = (inner: string) => `<p>${inner}</p>`;

describe("layoutPostMedia", () => {
  it("puts every table in a scroll box", () => {
    const table = "<table><tbody><tr><td>1</td></tr></tbody></table>";
    expect(layoutPostMedia(`<p>a</p>${table}<p>b</p>${table}`)).toBe(
      `<p>a</p><div class="post-table">${table}</div><p>b</p><div class="post-table">${table}</div>`
    );
  });

  it("marks a paragraph that is only an image, linked or not", () => {
    expect(layoutPostMedia(p(img(1)))).toBe(
      `<p class="post-media">${img(1)}</p>`
    );
    expect(layoutPostMedia(p(`<a href="/x">${img(1)}</a>`))).toBe(
      `<p class="post-media"><a href="/x">${img(1)}</a></p>`
    );
  });

  it("leaves an image inside text alone, so an icon stays in its line", () => {
    for (const html of [p(`I use ${img(1)} daily`), p(`${img(1)}<br>Source`)]) {
      expect(layoutPostMedia(html)).toBe(html);
    }
  });

  it("sets images that share a paragraph side by side", () => {
    expect(layoutPostMedia(p(`${img(1)}\n${img(2)}`))).toBe(
      `<div class="img-row">${img(1)}${img(2)}</div>`
    );
  });

  it("keeps a few images one by one, and makes a grid of a long run", () => {
    const run = (n: number) =>
      Array.from({ length: n }, (_, i) => p(img(i))).join("\n");
    expect(layoutPostMedia(run(4)).match(/post-media/g)).toHaveLength(4);

    const long = layoutPostMedia(`${run(5)}\n<p>text</p>`);
    expect(long.match(/img-grid/g)).toHaveLength(1);
    expect(long).not.toContain("post-media");
    expect(long).toContain("<p>text</p>");
  });
});
