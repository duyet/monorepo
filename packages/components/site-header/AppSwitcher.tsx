"use client";

import { cn } from "@duyet/libs/utils";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { APPS, CATEGORY_ORDER } from "./apps";
import { DuyetMark } from "./DuyetMark";
import type { AppKey } from "./types";

/** Brand mark plus the current app. Opens the list of every duyet.net app. */
export function AppSwitcher({
  currentApp = "home",
}: {
  currentApp?: AppKey;
}) {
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
    document.addEventListener("pointerdown", onDocPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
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
        className="group inline-flex h-10 cursor-pointer items-center gap-2.5 bg-transparent text-[0.9375rem] font-medium tracking-[-0.01em] text-[var(--rd-text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rd-ring)]"
      >
        {/* The mark has built-in padding; the negative margin puts its ink on the page edge. */}
        <span className="-ml-1.5 inline-flex h-9 w-9 text-[var(--rd-accent)] [&_span]:h-full [&_span]:w-full [&_span]:text-inherit">
          <DuyetMark />
        </span>
        {currentApp === "home" ? "duyet" : current.name}
        <ChevronDown
          aria-hidden
          className={cn(
            "h-3.5 w-3.5 text-[var(--rd-text-3)] group-hover:text-[var(--rd-text)]",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-full left-0 z-50 mt-2 max-h-[min(80vh,44rem)] w-[min(calc(100vw-2.5rem),30rem)] overflow-y-auto border border-[var(--rd-border-2)] bg-[var(--rd-bg)] p-5"
        >
          {CATEGORY_ORDER.map((category) => (
            <div key={category} className="mb-5 last:mb-0">
              <p className="m-0 mb-1 border-b border-[var(--rd-line)] pb-2 font-[family-name:var(--font-mono)] text-[0.75rem] uppercase tracking-[0.02em] text-[var(--rd-text-3)]">
                {category}
              </p>
              <div className="grid grid-cols-2 gap-x-5">
                {APPS.filter((a) => a.category === category).map((app) => (
                  <a
                    key={app.key}
                    href={app.href}
                    role="menuitem"
                    title={app.blurb}
                    aria-current={app.key === currentApp ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className="group/app flex h-9 items-center gap-2.5 text-[0.9375rem] text-[var(--rd-text)] no-underline hover:text-[var(--rd-accent-ink)] aria-[current=page]:text-[var(--rd-accent-ink)]"
                  >
                    <app.Icon className="h-4 w-4 shrink-0 text-[var(--rd-text-3)] group-hover/app:text-current" />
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
