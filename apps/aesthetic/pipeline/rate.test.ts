import { describe, expect, it } from "vitest";
import { rateImage } from "./rate";

async function render(svg: string): Promise<Buffer> {
  // sharp renders SVG, so tests need no binary fixtures.
  const { default: sharp } = await import("sharp");
  return sharp(Buffer.from(svg)).png().toBuffer();
}

const stripes = (colorA: string, colorB: string) => `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800">
  <rect width="800" height="800" fill="${colorA}"/>
  ${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 40}" y="0" width="20" height="800" fill="${colorB}"/>`).join("")}
</svg>`;

const solid = (color: string) => `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800">
  <rect width="800" height="800" fill="${color}"/>
</svg>`;

const rgbChannels = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

describe("rateImage", () => {
  it("scores a repeating warm pattern higher on pattern than a flat fill", async () => {
    const flat = await rateImage(
      await render(
        `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="#d8c3a5"/></svg>`
      ),
      { width: 800, height: 800 }
    );
    const repeated = await rateImage(
      await render(stripes("#d8c3a5", "#8b5e3c")),
      {
        width: 800,
        height: 800,
      }
    );
    expect(repeated.pattern).toBeGreaterThan(flat.pattern);
    expect(repeated.score).toBeGreaterThan(flat.score);
  });

  it("returns a bounded score, a palette and tags", async () => {
    const rating = await rateImage(
      await render(stripes("#e8dcc0", "#a8492a")),
      { width: 800, height: 800, title: "Vintage floral wallpaper" }
    );
    expect(rating.score).toBeGreaterThanOrEqual(0);
    expect(rating.score).toBeLessThanOrEqual(100);
    expect(rating.palette.length).toBeGreaterThan(0);
    expect(rating.palette[0]).toMatch(/^#[0-9a-f]{6}$/);
    expect(rating.tags).toContain("floral");
    expect(rating.tags).toContain("wallpaper");
  });

  it("gives a larger image a better resolution score", async () => {
    const buffer = await render(stripes("#e8dcc0", "#a8492a"));
    const small = await rateImage(buffer, { width: 300, height: 300 });
    const large = await rateImage(buffer, { width: 2400, height: 2400 });
    expect(large.resolution).toBeGreaterThan(small.resolution);
  });

  it("returns finite numbers for a grayscale image", async () => {
    const { default: sharp } = await import("sharp");
    const gray = await sharp(await render(stripes("#111111", "#eeeeee")))
      .grayscale()
      .png()
      .toBuffer();
    const rating = await rateImage(gray, { width: 800, height: 800 });
    for (const key of [
      "score",
      "resolution",
      "sharpness",
      "color",
      "vintage",
      "pattern",
    ] as const) {
      expect(Number.isFinite(rating[key])).toBe(true);
    }
    expect(rating.color).toBe(0);
    expect(rating.tags).toEqual([]);
    for (const hex of rating.palette) {
      const [r, g, b] = rgbChannels(hex);
      expect([r, g, b]).toEqual([r, r, r]);
    }
  });

  it("keeps a flat solid fill neutral: no edges, no pattern, one color", async () => {
    const rating = await rateImage(await render(solid("#d8c3a5")), {
      width: 800,
      height: 800,
    });
    expect(rating.sharpness).toBe(0);
    expect(rating.pattern).toBe(0);
    expect(rating.palette).toHaveLength(1);
    // A single hue with no variation is not "colorful" just because it is bright.
    expect(rating.color).toBeLessThan(30);
  });

  it("gives an all-black image a low score and a black palette", async () => {
    const rating = await rateImage(await render(solid("#000000")), {
      width: 800,
      height: 800,
    });
    expect(rating.palette).toEqual(["#000000"]);
    expect(rating.color).toBe(0);
    expect(rating.sharpness).toBe(0);
    expect(rating.pattern).toBe(0);
    expect(rating.tags).toEqual([]);
    expect(rating.score).toBeGreaterThanOrEqual(0);
    expect(rating.score).toBeLessThan(20);
  });

  it("returns the same palette, tags and score for the same input", async () => {
    const buffer = await render(stripes("#e8dcc0", "#a8492a"));
    const first = await rateImage(buffer, { width: 800, height: 800 });
    const second = await rateImage(buffer, { width: 800, height: 800 });
    expect(second.palette).toEqual(first.palette);
    expect(second.tags).toEqual(first.tags);
    expect(second.score).toBe(first.score);
  });

  it("handles a 1x1 image without NaN", async () => {
    const rating = await rateImage(
      await render(
        `<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="#ff0000"/></svg>`
      ),
      { width: 1, height: 1 }
    );
    for (const key of [
      "score",
      "resolution",
      "sharpness",
      "color",
      "vintage",
      "pattern",
    ] as const) {
      expect(Number.isFinite(rating[key])).toBe(true);
    }
    expect(rating.palette[0]).toMatch(/^#[0-9a-f]{6}$/);
  });
});
