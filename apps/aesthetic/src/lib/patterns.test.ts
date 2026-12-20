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

  it("treats an empty or whitespace query as no query", () => {
    const expected = filterPatterns(patterns, DEFAULT_FILTERS).map((p) => p.id);
    expect(
      filterPatterns(patterns, { ...DEFAULT_FILTERS, query: "   " }).map(
        (p) => p.id
      )
    ).toEqual(expected);
  });

  it("keeps only a perfect score at minScore 100", () => {
    const scores = [
      make({
        id: "perfect",
        rating: { ...make({ id: "x" }).rating, score: 100 },
      }),
      make({
        id: "almost",
        rating: { ...make({ id: "x" }).rating, score: 99 },
      }),
    ];
    expect(
      filterPatterns(scores, { ...DEFAULT_FILTERS, minScore: 100 }).map(
        (p) => p.id
      )
    ).toEqual(["perfect"]);
  });

  it("returns nothing for an unknown tag", () => {
    expect(
      filterPatterns(patterns, { ...DEFAULT_FILTERS, tag: "no-such-tag" })
    ).toEqual([]);
  });

  it("matches every query word regardless of order", () => {
    expect(
      filterPatterns(patterns, {
        ...DEFAULT_FILTERS,
        query: "textile ikat",
      }).map((p) => p.id)
    ).toEqual(["b"]);
    expect(
      filterPatterns(patterns, {
        ...DEFAULT_FILTERS,
        query: "ikat textile",
      }).map((p) => p.id)
    ).toEqual(["b"]);
  });

  it("does not reorder the input array", () => {
    const input = [...patterns];
    const before = input.map((p) => p.id);
    filterPatterns(input, { ...DEFAULT_FILTERS, sort: "title" });
    expect(input.map((p) => p.id)).toEqual(before);
  });
});

describe("patternTags", () => {
  it("returns unique tags ordered by frequency", () => {
    const tags = patternTags(patterns);
    expect(new Set(tags).size).toBe(tags.length);
    expect(tags[0]).toBe("floral");
  });
});
