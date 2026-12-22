"use client";

import { cn } from "@duyet/libs/utils";
import { LayoutGrid, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { AppCommandPalette } from "../AppCommandPalette";
import ThemeToggle from "../ThemeToggle";
import { AppsDrawer } from "./AppsDrawer";

export interface SiteNavV2Props {
  brandText?: string;
  brandHref?: string;
  links?: { name: string; href: string; active?: boolean }[];
  activeApp?:
    | "home"
    | "blog"
    | "cv"
    | "insights"
    | "photos"
    | "homelab"
    | "agent";
  className?: string;
  alwaysScrolled?: boolean;
}

export function SiteNavV2({
  brandText = "duyet.net",
  brandHref = "https://duyet.net",
  links = [],
  activeApp,
  className,
  alwaysScrolled = false,
}: SiteNavV2Props) {
  const [scrolled, setScrolled] = useState(alwaysScrolled);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    if (alwaysScrolled) {
      setScrolled(true);
      return;
    }
    if (typeof window === "undefined") return;

    const handleScroll = () => {
      setScrolled(window.scrollY > 4);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [alwaysScrolled]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      ) {
        return;
      }
      event.preventDefault();
      setPaletteOpen(true);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <header
        className={cn(
          "relative z-40 h-16 w-full border-b transition-colors duration-200",
          scrolled
            ? "border-border bg-background/90 backdrop-blur-md"
            : "border-transparent bg-transparent",
          className
        )}
      >
        <div className="mx-auto flex h-full max-w-[var(--rd-maxw)] items-center justify-between px-[var(--rd-pad)]">
          {/* Brand & Left Links */}
          <div className="flex items-center gap-8 h-full">
            <a
              href={brandHref}
              className="flex items-center gap-1.5 text-[0.9375rem] font-medium tracking-[-0.01em] text-foreground"
            >
              <span>{brandText}</span>
              <span
                className="h-[6px] w-[6px] bg-[var(--rd-accent)]"
                aria-hidden="true"
              />
            </a>

            {/* Desktop Links (Left Adjacent) */}
            {links.length > 0 && (
              <nav
                aria-label="Primary"
                className="hidden items-center gap-6 md:flex h-full"
              >
                {links.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    aria-current={link.active ? "page" : undefined}
                    className={cn(
                      "relative flex h-full items-center py-1.5 font-mono text-[0.75rem] tracking-[0.04em] uppercase transition-colors cursor-pointer",
                      "text-[var(--rd-text-3)] hover:text-foreground",
                      "after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:bg-[var(--rd-accent)]",
                      link.active
                        ? "text-foreground after:scale-x-100 after:opacity-100"
                        : "after:scale-x-0 after:opacity-0"
                    )}
                  >
                    {link.name}
                  </a>
                ))}
              </nav>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Command Palette Button (⌘K) */}
            <CommandPaletteButton onClick={() => setPaletteOpen(true)} />

            {/* Desktop Apps Drawer Button */}
            <AppsButton onClick={() => setDrawerOpen(true)} />

            {/* Theme Toggle */}
            <div className="hidden sm:block scale-90 origin-right">
              <ThemeToggle />
            </div>

            {/* Mobile Hamburger Drawer Trigger */}
            <MobileMenuButton onClick={() => setDrawerOpen(true)} />
          </div>
        </div>
      </header>

      {/* Slide-in Right Drawer */}
      <AppsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeApp={activeApp}
      />

      {paletteOpen ? (
        <AppCommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          hideDefaultTrigger={true}
        />
      ) : null}
    </>
  );
}

// Sub-components

function AppsButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="hidden md:flex h-8 w-8 items-center justify-center border border-border text-muted-foreground hover:border-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-accent)]"
      aria-label="Open applications drawer"
    >
      <LayoutGrid className="size-4" />
    </button>
  );
}

function CommandPaletteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 border border-border px-3 text-xs font-medium text-muted-foreground hover:border-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-accent)]"
      aria-label="Open command palette"
    >
      <span>Search</span>
      <kbd className="hidden sm:inline-block font-mono text-[9px] bg-muted px-1 py-0.5">
        ⌘K
      </kbd>
    </button>
  );
}

function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex md:hidden h-8 w-8 items-center justify-center border border-border text-muted-foreground hover:border-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-accent)]"
      aria-label="Open navigation menu"
    >
      <Menu className="size-4" />
    </button>
  );
}
