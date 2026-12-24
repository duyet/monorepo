import { describe, expect, it } from "vitest";
import { titleLetters, titleStylesExist } from "./title-letters";

describe("titleLetters", () => {
  it("gives every letter of the title its own style", () => {
    const letters = titleLetters();
    expect(letters.map((letter) => letter.char).join("")).toBe("aesthetic");
    expect(new Set(letters.map((letter) => letter.family)).size).toBe(
      letters.length
    );
    expect(titleStylesExist()).toBe(true);
  });
});
