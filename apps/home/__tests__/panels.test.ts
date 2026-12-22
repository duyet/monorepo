import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { panelFor } from "../src/data/panels";

describe("panelFor", () => {
  it("gives neighbours different panels and wraps around", () => {
    const first = panelFor(0);
    let i = 1;
    while (panelFor(i) !== first) i++;
    expect(i).toBeGreaterThanOrEqual(9);
    expect(new Set(Array.from({ length: i }, (_, n) => panelFor(n))).size).toBe(
      i
    );
  });

  it("only names panels that were generated", () => {
    for (let i = 0; i < 10; i++) {
      expect(existsSync(resolve(__dirname, `../public${panelFor(i)}`))).toBe(
        true
      );
    }
  });
});
