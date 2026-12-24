"use client";

import { cn } from "@duyet/libs/utils";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppGlyph } from "./AppGlyph";
import { APPS, CATEGORY_ORDER } from "./apps";
import { DuyetMark } from "./DuyetMark";
import type { AppKey } from "./types";

/** Brand mark plus the current app. Opens the list of every duyet.net app. */
export function AppSwitcher({ currentApp = "home" }: { currentApp?: AppKey }) {
  const current = APPS.find((a) => a.key === currentApp) ?? APPS[0];
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("pointerdown", onDocPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("pointerdown", onDocPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${current.name}: open apps menu`}
        className="group inline-flex h-11 cursor-pointer items-center gap-1 bg-transparent text-[0.875rem] font-medium md:h-8 text-[var(--rd-text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rd-ring)]"
      >
        {/* The mark has built-in padding; the negative margin puts its ink on the page edge. */}
        <span className="-ml-1 inline-flex h-[1.625rem] w-[1.625rem] [&_span]:h-full [&_span]:w-full [&_span]:text-inherit">
          <DuyetMark />
        </span>
        {currentApp === "home" ? "duyet" : current.name}
        <ChevronDown
          aria-hidden
          className={cn(
            "ml-1 h-3 w-3 text-[var(--rd-text-3)] group-hover:text-[var(--rd-text)]",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="fixed inset-x-0 bottom-0 top-[var(--rd-nav-h)] z-[1000] overflow-y-auto bg-[var(--rd-bg)] px-6 py-8"
        >
          {CATEGORY_ORDER.map((category) => (
            <div key={category} className="mb-4 last:mb-0">
              <p className="m-0 mb-2 text-[0.8125rem] font-medium text-[var(--rd-text-2)]">
                {category}
              </p>
              <div className="grid grid-cols-2 gap-x-6">
                {APPS.filter((a) => a.category === category).map((app) => (
                  <a
                    key={app.key}
                    href={app.href}
                    role="menuitem"
                    title={app.blurb}
                    aria-current={app.key === currentApp ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className="group/app flex h-14 items-center gap-3 text-[1.0625rem] text-[var(--rd-text)] no-underline hover:text-[var(--rd-text)] aria-[current=page]:text-[var(--rd-text)]"
                  >
                    <AppGlyph
                      appKey={app.key}
                      className="h-8 w-8 shrink-0 text-[var(--rd-text)]"
                    />
                    <span className="truncate">{app.name}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
