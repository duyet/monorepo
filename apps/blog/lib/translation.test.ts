import { describe, expect, it } from "vitest";
import {
  articleKey,
  canonicalSlug,
  hasVietnamese,
  languageAlternateLinks,
  parseTranslation,
  readingMinutes,
  splitPostSlug,
} from "./translation";

describe("translation", () => {
  it("detects Vietnamese prose and ignores English", () => {
    expect(hasVietnamese("GitHub là gì")).toBe(true);
    expect(hasVietnamese("What is GitHub?")).toBe(false);
  });

  it("normalizes a slug and its content key", () => {
    expect(canonicalSlug("2015/02/github-la-gi.html")).toBe(
      "/2015/02/github-la-gi"
    );
    expect(articleKey("/2015/02/github-la-gi")).toBe("2015-02-github-la-gi");
  });

  it("splits a post path and a chapter path", () => {
    expect(splitPostSlug("/2015/02/github-la-gi")).toEqual({
      year: "2015",
      month: "02",
      slug: "github-la-gi",
    });
    expect(splitPostSlug("/2026/01/coding-agent/opencode")).toEqual({
      year: "2026",
      month: "01",
      slug: "coding-agent",
      child: "opencode",
    });
  });

  it("points hreflang at the original URL and /en", () => {
    expect(languageAlternateLinks("/2015/02/github-la-gi")).toEqual([
      {
        rel: "alternate",
        hreflang: "vi",
        href: "https://blog.duyet.net/2015/02/github-la-gi",
      },
      {
        rel: "alternate",
        hreflang: "en",
        href: "https://blog.duyet.net/en/2015/02/github-la-gi",
      },
      {
        rel: "alternate",
        hreflang: "x-default",
        href: "https://blog.duyet.net/2015/02/github-la-gi",
      },
    ]);
  });

  it("reads a translation file", () => {
    const parsed = parseTranslation(`---
title: "What is GitHub?"
description: "A place to keep the code."
---

GitHub is where the code lives.
`);
    expect(parsed.title).toBe("What is GitHub?");
    expect(parsed.description).toBe("A place to keep the code.");
    expect(parsed.body).toBe("GitHub is where the code lives.");
  });

  it("counts reading time the same way as a post", () => {
    expect(readingMinutes("one two three")).toBe(1);
  });
});
