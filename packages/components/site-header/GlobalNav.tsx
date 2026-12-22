"use client";

import { cn } from "@duyet/libs/utils";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  excludeLocalNavItems,
  filterGlobalNav,
  GLOBAL_NAV,
  isNavActive,
} from "./apps";
import { twHeader } from "./tw";
import type { AppKey, LocalNavItem } from "./types";

export function GlobalNav({
  currentApp,
  localNav,
}: {
  currentApp: AppKey;
  localNav?: LocalNavItem[];
}) {
  const [pathname, setPathname] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setPathname(window.location.pathname.replace(/\/+$/, "") || "/");
  }, []);

  useEffect(() => {
    if (!openDropdown) return;
    const onPointerDown = (e: PointerEvent) => {
      // `?.` rather than a `!ref.current ||` guard: the ref can be null on the
      // first pointerdown after unmount, and a bare `.contains` would throw.
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openDropdown]);

  return (
    <nav
      ref={containerRef}
      className="flex flex-wrap items-center gap-x-3.5"
      aria-label="Site"
    >
      {excludeLocalNavItems(
        filterGlobalNav(GLOBAL_NAV, currentApp),
        localNav
      ).map((item) => {
        const active =
          isNavActive(item.match, currentApp, pathname) ||
          Boolean(
            item.children?.some((child) =>
              isNavActive(child.match, currentApp, pathname)
            )
          );

        if (item.children && item.children.length > 0) {
          const isOpen = openDropdown === item.label;
          return (
            <div key={item.href} className="relative">
              <button
                type="button"
                className={twHeader.link}
                data-active={active ? "true" : undefined}
                onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                aria-expanded={isOpen}
              >
                {item.label}
                <ChevronDown aria-hidden className="h-3 w-3" />
              </button>
              {isOpen ? (
                <div className={cn(twHeader.menu, "left-0 min-w-40")}>
                  {item.children.map((child) => (
                    <a
                      key={child.href}
                      href={child.href}
                      className={twHeader.menuLink}
                      aria-current={
                        isNavActive(child.match, currentApp, pathname)
                          ? "page"
                          : undefined
                      }
                    >
                      {child.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          );
        }

        return (
          <a
            key={item.href}
            href={item.href}
            className={twHeader.link}
            aria-current={active ? "page" : undefined}
            {...(item.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
