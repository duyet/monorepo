import { describe, expect, test } from "vitest";
import { r2ObjectKey, r2PhotoSlug, toR2Photo } from "@/lib/r2-cdn";

describe("r2 cdn urls", () => {
  test("builds a cache-busted object key and a photo the gallery can render", () => {
    expect(r2PhotoSlug("Hà Nội / night.JPG")).toBe("ha-noi-night-jpg");
    expect(r2ObjectKey("ha-noi", "abc123", "regular")).toBe(
      "photos/ha-noi/abc123/regular.webp"
    );
    expect(r2ObjectKey("ha-noi", "abc123", "raw")).toBe(
      "photos/ha-noi/abc123/raw.jpg"
    );

    const photo = toR2Photo(
      {
        id: "ha-noi",
        hash: "abc123",
        created_at: "2024-01-02T00:00:00.000Z",
        width: 3000,
        height: 2000,
        source: "local",
        source_id: "ha-noi.jpg",
      },
      "https://storage.duyet.net"
    );

    expect(photo.provider).toBe("r2");
    expect(photo.id).toBe("r2-ha-noi");
    expect(photo.urls.regular).toBe(
      "https://storage.duyet.net/photos/ha-noi/abc123/regular.webp"
    );
    expect(photo.urls.thumb).toBe(
      "https://storage.duyet.net/photos/ha-noi/abc123/thumb.webp"
    );
    expect(photo.links?.download_location).toBe(photo.urls.raw);
  });
});
