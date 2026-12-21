import { afterEach, describe, expect, it, vi } from "vitest";
import { dedupeMedia, fetchXMedia } from "./x";

const photo = (url: string) => ({ url, type: "image" });

afterEach(() => {
  vi.unstubAllGlobals();
});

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

describe("fetchXMedia", () => {
  it("falls back to fxtwitter when vxtwitter is rate limited", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (input: string | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.includes("vxtwitter")) return new Response("", { status: 429 });
      return new Response(
        JSON.stringify({
          tweet: {
            text: "waves",
            author: { screen_name: "ito_asa_", name: "ito" },
            media: {
              photos: [
                {
                  url: "https://pbs.twimg.com/media/a.jpg?name=orig",
                  width: 10,
                  height: 20,
                },
              ],
            },
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    });

    const media = await fetchXMedia("https://x.com/ito_asa_/status/1");

    expect(calls).toEqual([
      "https://api.vxtwitter.com/ito_asa_/status/1",
      "https://api.fxtwitter.com/ito_asa_/status/1",
    ]);
    expect(media).toHaveLength(1);
    expect(media[0]).toMatchObject({
      title: "waves (1/1)",
      imageUrl: "https://pbs.twimg.com/media/a.jpg?name=large",
      width: 10,
      height: 20,
      source: { kind: "x", name: "X · @ito_asa_" },
    });
  });
});
