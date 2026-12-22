import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArtBackground } from "../editorial/ArtBackground";
import { categoryGlyph, glyphPath } from "../editorial/PixelGlyph";

const css = readFileSync(resolve(__dirname, "../styles.css"), "utf8");

describe("ArtBackground", () => {
  it("is decorative, and never catches clicks or prints", () => {
    const { container } = render(<ArtBackground />);
    const root = container.firstElementChild;
    expect(root?.getAttribute("aria-hidden")).toBe("true");
    expect(root?.className).toContain("pointer-events-none");
    expect(root?.className).toContain("print:hidden");
  });

  it("stops moving under prefers-reduced-motion", () => {
    const { container } = render(<ArtBackground />);
    for (const layer of container.firstElementChild?.children ?? []) {
      expect(layer.className).toContain("motion-reduce:animate-none");
    }
  });

  it("drifts by exactly one tile, so the loop has no seam", () => {
    const { container } = render(<ArtBackground />);
    for (const layer of container.firstElementChild?.children ?? []) {
      const { style } = layer as HTMLElement;
      const token = style.maskImage.match(/--rd-art-\w+/)?.[0];
      const tile = style.getPropertyValue("--art-tile");
      const declared = css.match(new RegExp(`${token}: url\\(.*?width='(\\d+)'`));
      expect(`${declared?.[1]}px`).toBe(tile);
    }
  });
});

describe("pixel glyphs", () => {
  it("draws one closed run per inked span", () => {
    const path = glyphPath("spark");
    expect(path.startsWith("M5 0h2v1h-2z")).toBe(true);
    expect(path).toContain("M0 5h12v1h-12z");
  });

  it("maps categories whatever their case, and falls back for new ones", () => {
    expect(categoryGlyph("Data Engineering")).toBe("pipeline");
    expect(categoryGlyph("Javascript")).toBe("braces");
    expect(categoryGlyph("Something new")).toBe("note");
  });
});
