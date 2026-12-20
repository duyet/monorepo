import { describe, expect, it } from "vitest";
import { dedupeMedia } from "./x";

const photo = (url: string) => ({ url, type: "image" });

describe("dedupeMedia", () => {
  it("keeps the first of each distinct media URL", () => {
    const media = dedupeMedia([
      photo("https://pbs.twimg.com/media/a.jpg"),
      photo("https://pbs.twimg.com/media/b.jpg"),
    ]);
    expect(media.map((m) => m.url)).toEqual([
      "https://pbs.twimg.com/media/a.jpg?name=large",
      "https://pbs.twimg.com/media/b.jpg?name=large",
    ]);
  });

  it("drops an exact duplicate", () => {
    const url = "https://pbs.twimg.com/media/a.jpg";
    expect(dedupeMedia([photo(url), photo(url)])).toHaveLength(1);
  });

  it("normalizes twimg sizes before deduping", () => {
    const media = dedupeMedia([
      photo("https://pbs.twimg.com/media/a.jpg?name=small"),
      photo("https://pbs.twimg.com/media/a.jpg?name=large"),
    ]);
    expect(media).toHaveLength(1);
    expect(media[0].url).toContain("name=large");
  });

  it("leaves non-twimg URLs alone and still dedupes them", () => {
    const media = dedupeMedia([
      photo("https://example.com/p.jpg"),
      photo("https://example.com/p.jpg"),
    ]);
    expect(media).toEqual([photo("https://example.com/p.jpg")]);
  });

  it("returns an empty list for no media", () => {
    expect(dedupeMedia([])).toEqual([]);
  });
});
