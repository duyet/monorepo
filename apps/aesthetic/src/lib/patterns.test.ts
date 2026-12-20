import { describe, expect, it } from "vitest";
import {
  DEFAULT_FILTERS,
  filterPatterns,
  patternTags,
  type Pattern,
} from "./patterns";

function make(overrides: Partial<Pattern> & { id: string }): Pattern {
  return {
    title: "Floral damask",
    image: "/p/a.webp",
    thumb: "/p/a-thumb.webp",
    width: 1200,
    height: 900,
    palette: ["#c2a878"],
    tags: ["floral", "ochre"],
    source: {
      kind: "met",
      name: "The Met · Open Access",
      url: "https://example.com/a",
    },
    rating: {
      score: 70,
      resolution: 80,
      sharpness: 60,
      color: 50,
      vintage: 75,
      pattern: 65,
    },
    collectedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

const patterns = [
  make({ id: "a", rating: { ...make({ id: "x" }).rating, score: 90 } }),
  make({
    id: "b",
    title: "Ikat textile",
    tags: ["ikat", "floral"],
    source: { kind: "wikimedia", name: "Wikimedia Commons", url: "x" },
    collectedAt: "2026-12-10T00:00:00.000Z",
    rating: { ...make({ id: "x" }).rating, score: 40 },
  }),
  make({
    id: "c",
    title: "Chinoiserie wallpaper",
    palette: ["#2f4f4f"],
    tags: ["wallpaper", "teal"],
    rating: { ...make({ id: "x" }).rating, score: 60 },
  }),
];

describe("filterPatterns", () => {
  it("sorts by score by default", () => {
    expect(filterPatterns(patterns, DEFAULT_FILTERS).map((p) => p.id)).toEqual([
      "a",
      "c",
      "b",
    ]);
  });

  it("filters by source and minimum score together", () => {
    const result = filterPatterns(patterns, {
      ...DEFAULT_FILTERS,
      source: "met",
      minScore: 65,
    });
    expect(result.map((p) => p.id)).toEqual(["a"]);
  });

  it("searches titles, tags and palette hex", () => {
    expect(
      filterPatterns(patterns, { ...DEFAULT_FILTERS, query: "ikat" }).map(
        (p) => p.id
      )
    ).toEqual(["b"]);
    expect(
      filterPatterns(patterns, { ...DEFAULT_FILTERS, query: "#2f4f4f" }).map(
        (p) => p.id
      )
    ).toEqual(["c"]);
  });

  it("sorts newest first", () => {
    expect(
      filterPatterns(patterns, { ...DEFAULT_FILTERS, sort: "newest" }).map(
        (p) => p.id
      )
    ).toEqual(["b", "a", "c"]);
  });
});

describe("patternTags", () => {
  it("returns unique tags ordered by frequency", () => {
    const tags = patternTags(patterns);
    expect(new Set(tags).size).toBe(tags.length);
    expect(tags[0]).toBe("floral");
  });
});
