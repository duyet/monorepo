"use client";

import { cn } from "@duyet/libs/utils";
import { ChevronDown, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";
import {
  excludeLocalNavItems,
  filterGlobalNav,
  GLOBAL_NAV,
  isNavActive,
} from "./apps";
import { isLocalNavActive } from "./LocalNav";
import { twHeader } from "./tw";
import type { AppKey, LocalNavItem } from "./types";

export function MobileNav({
  currentApp,
  localNav,
  activeHref,
}: {
  currentApp: AppKey;
  localNav?: LocalNavItem[];
  activeHref?: string;
}) {
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [pathname, setPathname] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPathname(window.location.pathname.replace(/\/+$/, "") || "/");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      // `?.` rather than a `!ref.current ||` guard: the ref can be null on the
      // first pointerdown after unmount, and a bare `.contains` would throw.
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setOpenDropdown(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div ref={containerRef} className="relative md:hidden">
      <Button
        variant="ghost"
        size="icon"
        className="-mr-3 h-11 w-11"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open menu"
        aria-expanded={open}
      >
        <Menu className="size-5" />
      </Button>

      {open && (
        <nav className={cn(twHeader.menu, "right-0 w-52")} aria-label="Menu">
          {localNav?.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(twHeader.menuLink, "h-11")}
              aria-current={
                isLocalNavActive(item.href, activeHref ?? pathname ?? undefined)
                  ? "page"
                  : undefined
              }
              {...(item.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {item.label}
            </a>
          ))}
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
                <div key={item.href}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                    className={cn(twHeader.menuLink, "h-11")}
                    data-active={active ? "true" : undefined}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className={cn("h-3.5 w-3.5", isOpen && "rotate-180")}
                    />
                  </button>
                  {isOpen
                    ? item.children.map((child) => (
                        <a
                          key={child.href}
                          href={child.href}
                          onClick={() => setOpen(false)}
                          className={cn(twHeader.menuLink, "h-11 pl-7")}
                          aria-current={
                            isNavActive(child.match, currentApp, pathname)
                              ? "page"
                              : undefined
                          }
                        >
                          {child.label}
                        </a>
                      ))
                    : null}
                </div>
              );
            }

            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(twHeader.menuLink, "h-11")}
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
      )}
    </div>
  );
}
