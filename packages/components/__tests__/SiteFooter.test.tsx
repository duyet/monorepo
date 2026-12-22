import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "../SiteFooter";

const HOME_PUBLIC = resolve(__dirname, "../../../apps/home/public");

describe("SiteFooter", () => {
  it("renders social handles and no copyright year", () => {
    const { container } = render(<SiteFooter />);
    expect(container.textContent).not.toContain("©");
    expect(container.querySelector('[aria-label="GitHub"]')?.getAttribute("href")).toBe(
      "https://github.com/duyet"
    );
    expect(container.querySelector('[aria-label="X"]')?.getAttribute("href")).toBe(
      "https://x.com/_duyet"
    );
    expect(
      container.querySelector('[aria-label="LinkedIn"]')?.getAttribute("href")
    ).toBe("https://linkedin.com/in/duyet");
  });

  it("does not render the duyetbot maintenance line", () => {
    const { container } = render(<SiteFooter />);
    expect(container.textContent).not.toContain("Continuously maintained");
    expect(container.textContent).toContain("duyetbot");
  });

  it("dofollow-refers first-party projects", () => {
    const { container } = render(
      <SiteFooter referralSource="blog.duyet.net" />,
    );
    const anyrouter = container.querySelector(
      'a[href*="anyrouter.dev"]',
    ) as HTMLAnchorElement | null;
    expect(anyrouter).toBeTruthy();
    expect(anyrouter?.href).toContain("utm_source=blog.duyet.net");
    expect(anyrouter?.href).toContain("ref=blog.duyet.net");
    expect(anyrouter?.getAttribute("rel")).toBeNull();
    expect(container.textContent).toContain("Templatebot");
    expect(container.textContent).toContain("Agent State");
    expect(container.textContent).toContain("OMA");
    expect(container.textContent).toContain("Summa");
    expect(container.textContent).toContain("Aesthetic");
    expect(container.textContent).not.toContain("ShareHTML");
  });

  it("shows a logo that exists before every project, and nowhere else", () => {
    const { container } = render(<SiteFooter />);
    const icons = [...container.querySelectorAll("a > img")];
    expect(icons).toHaveLength(8);
    for (const icon of icons) {
      expect(icon.getAttribute("alt")).toBe("");
      const file = new URL(icon.getAttribute("src") ?? "").pathname;
      expect(existsSync(`${HOME_PUBLIC}${file}`), file).toBe(true);
    }
  });
});
