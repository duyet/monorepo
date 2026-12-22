import { twHeader } from "./tw";
import type { LocalNavItem } from "./types";

/** True when `activeHref` is the item's page or a page below it. */
export function isLocalNavActive(href: string, activeHref?: string): boolean {
  if (!activeHref) return false;
  const path = activeHref.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const target = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (path === target) return true;
  if (target === "/") return false;
  return path.startsWith(`${target}/`);
}

export function LocalNav({
  items,
  activeHref,
}: {
  items: LocalNavItem[];
  activeHref?: string;
}) {
  if (items.length === 0) return null;

  return (
    <nav className="flex flex-wrap items-center gap-x-3.5" aria-label="App">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className={twHeader.link}
          aria-current={
            isLocalNavActive(item.href, activeHref) ? "page" : undefined
          }
          {...(item.external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
