import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArtCanvas, TextArt, WordArt } from "../art/ArtCanvas";
import {
  type ArtSpec,
  artAt,
  artFor,
  artForTopic,
  baseOf,
  SITE_ARTS,
} from "../art/arts";
import { PATTERNS } from "../art/engine";
import { GLYPH_NAMES, Glyph } from "../art/Glyph";
import { block, toneAt } from "../editorial/Block";
import { SiteFooter } from "../SiteFooter";

const known = ({ pattern, variant, palette }: ArtSpec) => {
  const family = PATTERNS[pattern];
  return (
    variant in family.variants &&
    typeof palette === "string" &&
    palette in family.palettes
  );
};

describe("art choices", () => {
  it("only names pictures the engine can draw", () => {
    for (const art of Object.values(SITE_ARTS)) expect(known(art)).toBe(true);
    for (let i = 0; i < 40; i++) expect(known(artAt(i))).toBe(true);
  });

  it("gives neighbors different families, also where the list wraps", () => {
    for (let i = 0; i < 40; i++) {
      expect(artAt(i).pattern).not.toBe(artAt(i + 1).pattern);
    }
  });

  it("draws covers from every family, each with a color to wait in", () => {
    const covers = Array.from({ length: 400 }, (_, i) => artFor(`/post-${i}`));
    for (const art of covers) {
      expect(known(art)).toBe(true);
      expect(baseOf(art)).toMatch(/^#/);
    }
    expect(new Set(covers.map((art) => art.pattern)).size).toBe(4);
    expect(new Set(covers.map((art) => art.variant)).size).toBe(34);
  });

  // Readers know these covers. A failure means that every cover changed.
  it("never changes the cover of a slug", () => {
    expect(artFor("/2026/02/claws")).toEqual({
      pattern: "cells",
      variant: "stem",
      palette: "Iodine",
      seed: 4171,
    });
  });

  it("picks a picture that matches the subject", () => {
    expect(artForTopic("Machine Learning")).toMatchObject({
      pattern: "cells",
      variant: "neuron",
    });
    expect(artForTopic("Javascript")).toMatchObject({
      pattern: "collage",
      variant: "circuit",
    });
    expect(artForTopic("Data Engineering")).toMatchObject({
      variant: "sliderule",
    });
    expect(artForTopic("AI")).toMatchObject({ variant: "culture" });
    expect(artForTopic("something-else")).toEqual(artFor("something-else"));
    expect(known(artForTopic("Rust"))).toBe(true);
  });

  it("keeps the picture of a post wherever it is shown", () => {
    expect(artFor("/2026/07/anyrouter")).toEqual(artFor("/2026/07/anyrouter"));
    expect(artFor("/2026/07/anyrouter")).not.toEqual(
      artFor("/2026/08/grok-bot")
    );
  });
});

describe("WordArt", () => {
  it("keeps every letter as text, each in its own picture", () => {
    const { container } = render(<WordArt word="photos" />);
    expect(container.textContent).toBe("photos");
    expect(container.querySelectorAll("canvas")).toHaveLength(6);
    expect(container.querySelectorAll("[data-slot='letter-art']")).toHaveLength(
      6
    );
  });

  it("leaves a gap for a space instead of a blank letter", () => {
    const { container } = render(<WordArt word="x algo" />);
    expect(container.textContent).toBe("x algo");
    expect(container.querySelectorAll("canvas")).toHaveLength(5);
  });
});

describe("TextArt", () => {
  it("is real text, for search engines and pages without scripts", () => {
    const { getByText } = render(<TextArt art={artAt(0)}>notes</TextArt>);
    expect(getByText("notes").className).not.toContain("text-transparent");
  });
});

describe("ArtCanvas", () => {
  it("hides the picture from screen readers but not its content", () => {
    const { container, getByText } = render(
      <ArtCanvas art={artAt(0)}>AnyRouter</ArtCanvas>
    );
    expect(
      container.querySelector("canvas")?.closest("[aria-hidden]")
    ).not.toBeNull();
    expect(getByText("AnyRouter").closest("[aria-hidden]")).toBeNull();
  });
});

describe("Glyph", () => {
  it("prints the same markup every time, without broken numbers", () => {
    for (const name of GLYPH_NAMES) {
      for (let seed = 0; seed < 6; seed++) {
        const draw = () =>
          render(<Glyph name={name} seed={seed} n={seed * 3} />).container
            .innerHTML;
        expect(draw()).toBe(draw());
        expect(draw()).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  });

  it("shows one seed per post in the sunflower", () => {
    const { container } = render(<Glyph name="spiral" n={57} />);
    expect(container.querySelectorAll("circle")).toHaveLength(57);
  });
});

/** WCAG contrast of two #rrggbb or rgb() colors, the first drawn over the second. */
function contrast(text: string, surface: string): number {
  const hex = surface.match(/\w\w/g)?.map((c) => Number.parseInt(c, 16)) ?? [];
  const [r, g, b, a = 1] = (text.match(/[\d.]+/g) ?? []).map(Number);
  const mixed = [r, g, b].map((c, i) => c * a + hex[i] * (1 - a));
  const light = (rgb: number[]) => {
    const [x, y, z] = rgb.map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * x + 0.7152 * y + 0.0722 * z;
  };
  const [hi, lo] = [light(mixed), light(hex)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

describe("block", () => {
  it("keeps small text readable on every tone", () => {
    for (let i = 0; i < 9; i++) {
      const tone = toneAt(i);
      const style = block({ tone }).style as Record<string, string>;
      for (const token of ["--rd-text", "--rd-text-2", "--rd-text-3"]) {
        const ratio = contrast(style[token], style.backgroundColor);
        expect(ratio, `${token} on ${tone}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("SiteFooter", () => {
  it("names its art, links to the code, and can shuffle", () => {
    const { getByText, getByRole } = render(<SiteFooter art="loom" />);
    const credit = getByText(SITE_ARTS.loom.title).closest("a");
    expect(credit?.href).toContain("packages/components/art");
    expect(getByRole("button", { name: "Shuffle" })).toBeTruthy();
  });
});
