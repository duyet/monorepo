import { describe, expect, it } from "vitest";
import {
  ANTHROPIC_FAMILIES,
  COMBINE_FAMILIES,
  FAMILIES,
  type Family,
  STRUCTURAL_FAMILIES,
  combine,
  combineAll,
  describePiece,
  hash,
  layersForRoll,
  mixCount,
  mulberry32,
  paletteFor,
  reproduce,
  reproduceLabel,
  stackLabel,
} from "./code-mix";

const colors = ["#1b2838", "#c4522b", "#e6d3a3", "#2f5a3c", "#f4efe4"];

function luminance(value: string): number {
  const r = Number.parseInt(value.slice(1, 3), 16);
  const g = Number.parseInt(value.slice(3, 5), 16);
  const b = Number.parseInt(value.slice(5, 7), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function paperInkGap(palette: Record<string, unknown>): number {
  const paper = (palette.paper ?? palette.shell ?? palette.back) as string;
  const ink = (palette.ink ?? palette.stain ?? palette.dark) as string;
  return luminance(paper) - luminance(ink);
}

describe("describePiece", () => {
  it("names one drawing and a stack as the same picture", () => {
    const one = describePiece([{ family: "curve", variant: "guilloche" }]);
    expect(one.tags).toEqual(["rosette"]);
    expect(one.about).toBe("Banknote rosettes turning against each other.");

    const both = describePiece([
      { family: "curve", variant: "guilloche" },
      { family: "grain", variant: "dunes" },
    ]);
    expect(both.tags).toEqual(["rosette", "dunes"]);
    expect(both.about).toContain("and at the same time");
    expect(both.about).toContain("ridges lit along each crest");
    expect(both.about.endsWith(".")).toBe(true);

    const all = describePiece(
      COMBINE_FAMILIES.map((family) => ({
        family,
        variant: FAMILIES[family][0],
      }))
    );
    expect(all.about.startsWith("All of these at once:")).toBe(true);
    expect(all.tags.length).toBeLessThanOrEqual(4);
  });
});

describe("mulberry32 and hash", () => {
  it("repeats the same sequence for the same seed", () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(mulberry32(7)()).not.toBe(mulberry32(8)());
    expect(hash("aesthetic")).toBe(hash("aesthetic"));
    expect(hash("a")).not.toBe(hash("b"));
  });
});

describe("paletteFor", () => {
  it("shapes each family and keeps paper away from ink", () => {
    const muddy = ["#808080", "#848484", "#7c7c7c", "#888888", "#787878"];
    expect(paletteFor("grain", colors)).toMatchObject({
      back: expect.any(String),
      colors: expect.any(Array),
    });
    expect(paletteFor("grain", colors)).not.toHaveProperty("tissue");
    expect(paletteFor("cells", colors)).toHaveProperty("tissue");
    expect(paletteFor("cells", colors)).not.toHaveProperty("paper");
    expect(paletteFor("collage", colors)).toHaveProperty("flat");
    expect(paletteFor("dial", colors)).toHaveProperty("face");
    expect(paletteFor("curve", colors)).toHaveProperty("sea");
    expect(paletteFor("atelier", colors)).toHaveProperty("paper");
    expect(paletteFor("atelier", colors)).not.toHaveProperty("sea");
    // A flat gray still gets a darker ink and a lighter paper, not one tone.
    expect(paperInkGap(paletteFor("curve", muddy))).toBeGreaterThan(0.2);
    expect(paperInkGap(paletteFor("press", muddy))).toBeGreaterThan(0.2);
    expect(paperInkGap(paletteFor("collage", muddy))).toBeGreaterThan(0.2);
    const curve = paletteFor("curve", muddy);
    expect(curve.paper).not.toBe(curve.ink);
    const tissue = paletteFor("cells", muddy).tissue as string[];
    expect(
      luminance(tissue[4] ?? "") - luminance(tissue[0] ?? "")
    ).toBeGreaterThan(0.2);
    const input = [...colors];
    paletteFor("horizon", input);
    expect(input).toEqual(colors);
  });

  it("does not hand one family's object to another", () => {
    const twin = { pattern: "cells" as const, variant: "leaf", seed: 99 };
    const layers = reproduce(colors, twin);
    expect(layers[1]?.palette).toEqual(paletteFor("cells", colors));
    expect(layers[0]?.palette).toEqual(
      paletteFor(layers[0]?.family ?? "grain", colors)
    );
    expect(layers[0]?.palette).not.toEqual(layers[1]?.palette);
  });
});

describe("reproduce", () => {
  it("lays a wash under the twin", () => {
    const twin = { pattern: "curve", variant: "lissajous", seed: 1234 };
    const layers = reproduce(colors, twin);
    expect(layers).toHaveLength(2);
    expect(["grain", "horizon"]).toContain(layers[0]?.family);
    expect(layers[0]).toMatchObject({ blend: "normal", opacity: 1 });
    expect(layers[1]).toMatchObject({
      family: "curve",
      variant: "lissajous",
      blend: "multiply",
      opacity: 0.82,
      seed: 1234,
    });
    expect(reproduce(colors, twin)).toEqual(layers);
    expect(reproduceLabel(layers)).toBe("Reproduce · Curve");
  });

  it("picks one structural family when there is no twin", () => {
    const layers = reproduce(colors, null);
    expect(layers).toHaveLength(1);
    expect(STRUCTURAL_FAMILIES).toContain(layers[0]?.family);
    expect(["grain", "horizon", "dial"]).not.toContain(layers[0]?.family);
  });
});

describe("combine", () => {
  it("is deterministic and skips dial", () => {
    const a = combine(colors, 42, 3);
    const b = combine(colors, 42, 3);
    expect(a).toEqual(b);
    expect(combine(colors, 43, 3)).not.toEqual(a);
    expect(a).toHaveLength(3);
    expect(new Set(a.map((layer) => layer.family)).size).toBe(3);
    expect(a.some((layer) => layer.family === "dial")).toBe(false);
    expect(a[0]).toMatchObject({ blend: "normal", opacity: 1 });
    for (const layer of a.slice(1)) {
      expect(layer.opacity).toBeGreaterThanOrEqual(0.55);
      expect(layer.opacity).toBeLessThanOrEqual(0.8);
      expect(["multiply", "overlay"]).toContain(layer.blend);
    }
    for (const layer of a) {
      expect(FAMILIES[layer.family]).toContain(layer.variant);
    }
  });

  it("stays inside an allow-list", () => {
    const layers = combine(colors, 7, 3, ANTHROPIC_FAMILIES);
    expect(layers).toHaveLength(3);
    for (const layer of layers) {
      expect(ANTHROPIC_FAMILIES).toContain(layer.family);
    }
    const narrow = combine(colors, 3, 3, ["dial", "curve", "grain"]);
    expect(narrow.map((layer) => layer.family)).not.toContain("dial");
    expect(narrow.length).toBeLessThanOrEqual(2);
    expect(combine(colors, 1, 2, ["dial"])).toHaveLength(2);
  });

  it("stacks every family except dial", () => {
    const layers = combineAll(colors, 11);
    expect(layers.map((layer) => layer.family)).toEqual([...COMBINE_FAMILIES]);
    expect(layers).toHaveLength(COMBINE_FAMILIES.length);
    expect(COMBINE_FAMILIES).not.toContain("dial");
    expect(COMBINE_FAMILIES).toContain("atelier");
    expect(layers.some((layer) => layer.family === "dial")).toBe(false);
    expect(combineAll(colors, 11)).toEqual(layers);
    expect(layers[0]).toMatchObject({ blend: "normal", opacity: 1 });
    for (const layer of layers.slice(1)) {
      expect(layer.opacity).toBeGreaterThanOrEqual(0.28);
      expect(layer.opacity).toBeLessThanOrEqual(0.4);
      expect(["multiply", "overlay"]).toContain(layer.blend);
    }
  });
});

describe("layersForRoll", () => {
  const twin = { pattern: "press", variant: "hatch", seed: 5 };

  it("reproduces, then combines, then stacks all on every 4th shuffle", () => {
    const base = layersForRoll(colors, twin, 0, 5);
    expect(base.animate).toBe(true);
    expect(base.label.startsWith("Reproduce")).toBe(true);
    expect(base.layers[1]?.family).toBe("press");

    const mixed = layersForRoll(colors, twin, 1, 5);
    expect(mixed.animate).toBe(true);
    expect(mixed.layers.length).toBe(mixCount(5 + 997));
    expect(mixed.label).toBe(stackLabel(mixed.layers));

    const all = layersForRoll(colors, twin, 4, 5);
    expect(all.animate).toBe(false);
    expect(all.layers).toHaveLength(COMBINE_FAMILIES.length);
    expect(all.label).toBe("All");
    expect(layersForRoll(colors, twin, 2, 9)).toEqual(
      layersForRoll(colors, twin, 2, 9)
    );
  });

  it("uses a known family for every layer", () => {
    const families = new Set<Family>(Object.keys(FAMILIES) as Family[]);
    for (const roll of [0, 1, 2, 3, 4, 8]) {
      for (const layer of layersForRoll(colors, null, roll, 99).layers) {
        expect(families.has(layer.family)).toBe(true);
      }
    }
  });
});
