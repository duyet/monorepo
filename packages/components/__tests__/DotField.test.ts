import { describe, expect, it } from "vitest";
import {
  ALPHA_STEPS,
  collectDots,
  type DotFieldVariant,
} from "../editorial/DotField";

const VARIANTS: DotFieldVariant[] = ["horizon", "wave"];
const count = (buckets: number[][]) =>
  buckets.reduce((n, b) => n + b.length / 3, 0);

describe("collectDots", () => {
  it.each(VARIANTS)("%s is deterministic so frames do not flicker", (v) => {
    expect(collectDots(v, 1425, 112, 1.5)).toEqual(
      collectDots(v, 1425, 112, 1.5)
    );
  });

  it.each(VARIANTS)("%s keeps every dash inside the canvas", (v) => {
    for (const [w, h] of [
      [1425, 160],
      [375, 72],
    ]) {
      for (const dots of collectDots(v, w, h, 3)) {
        for (let i = 0; i < dots.length; i += 3) {
          expect(dots[i]).toBeGreaterThanOrEqual(0);
          expect(dots[i] + dots[i + 2]).toBeLessThanOrEqual(w);
          expect(dots[i + 1]).toBeGreaterThanOrEqual(0);
          expect(dots[i + 1]).toBeLessThanOrEqual(h - 1);
        }
      }
    }
  });

  it.each(VARIANTS)("%s stays within the per-frame draw budget", (v) => {
    const n = count(collectDots(v, 1920, 160, 0));
    expect(n).toBeGreaterThan(500);
    expect(n).toBeLessThan(9000);
  });

  it("horizon is monochrome; the tick rule is its only accent", () => {
    const buckets = collectDots("horizon", 1425, 112, 0);
    expect(count(buckets.slice(ALPHA_STEPS))).toBe(0);
  });

  it("wave drifts to the accent toward the right edge", () => {
    const buckets = collectDots("wave", 1425, 160, 0);
    const accent = buckets
      .slice(ALPHA_STEPS)
      .flatMap((b) => b.filter((_, i) => i % 3 === 0));
    const share = accent.length / count(buckets);
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.45);
    const right = accent.filter((x) => x > 1425 / 2).length;
    expect(right / accent.length).toBeGreaterThan(0.75);
  });
});
