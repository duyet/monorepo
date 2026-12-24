import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageSwitch } from "./-language-switch";

const params = { year: "2015", month: "02", slug: "github-la-gi" };

describe("LanguageSwitch", () => {
  it("links to English from the Vietnamese page", () => {
    const { getByText, queryByText } = render(
      <LanguageSwitch lang="vi" {...params} />
    );
    expect(getByText("Tiếng Việt").getAttribute("aria-current")).toBe("true");
    expect(getByText("Tiếng Việt").tagName).toBe("SPAN");
    expect(getByText("English").getAttribute("href")).toBe(
      "/en/2015/02/github-la-gi/"
    );
    expect(queryByText("Translated by AI")).toBeNull();
  });

  it("links back to the original URL from English and marks the translation", () => {
    const { getByText, queryByText } = render(
      <LanguageSwitch lang="en" {...params} />
    );
    expect(getByText("English").getAttribute("aria-current")).toBe("true");
    expect(getByText("Tiếng Việt").getAttribute("href")).toBe(
      "/2015/02/github-la-gi/"
    );
    expect(getByText("Translated by AI")).not.toBeNull();
    expect(queryByText("Translated by AI")?.getAttribute("title")).toBe(
      "Machine-translated from the Vietnamese original."
    );
  });

  it("keeps a chapter on its own path", () => {
    const { getByText } = render(
      <LanguageSwitch lang="vi" {...params} child="intro" />
    );
    expect(getByText("English").getAttribute("href")).toBe(
      "/en/2015/02/github-la-gi/intro/"
    );
  });
});
