"use client";

import { cn } from "@duyet/libs/utils";
import { AppSwitcher } from "./AppSwitcher";
import { GlobalNav } from "./GlobalNav";
import { LocalNav } from "./LocalNav";
import { MobileNav } from "./MobileNav";
import { ThemeButton } from "./ThemeButton";
import type { SiteHeaderProps } from "./types";

export type { SiteHeaderProps } from "./types";

export function SiteHeader({
  currentApp = "home",
  localNav,
  activeHref,
  className,
  hideThemeToggle = false,
}: SiteHeaderProps) {
  return (
    <header
      className={cn("sticky top-0 z-[999] w-full bg-[var(--rd-bg)]", className)}
    >
      <div className="mx-auto flex min-h-[var(--rd-nav-h)] max-w-[var(--rd-maxw)] items-center gap-4 px-[var(--rd-pad)]">
        <AppSwitcher currentApp={currentApp} />
        <div className="ml-auto flex shrink-0 items-center gap-2 md:shrink">
          <div className="flex flex-wrap items-center justify-end gap-x-3.5 max-md:hidden">
            {localNav && localNav.length > 0 ? (
              <LocalNav items={localNav} activeHref={activeHref} />
            ) : null}
            <GlobalNav currentApp={currentApp} localNav={localNav} />
          </div>
          {!hideThemeToggle ? <ThemeButton /> : null}
          <MobileNav
            currentApp={currentApp}
            localNav={localNav}
            activeHref={activeHref}
          />
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
