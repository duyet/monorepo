"use client";

import { cn } from "@duyet/libs/utils";
import { AppSwitcher } from "./AppSwitcher";
import { GlobalNav } from "./GlobalNav";
import { LocalNav } from "./LocalNav";
import { MobileNav } from "./MobileNav";
import { ThemeButton } from "./ThemeButton";
import { twHeader } from "./tw";
import type { SiteHeaderProps } from "./types";

export type { SiteHeaderProps } from "./types";

export function SiteHeader({
  currentApp = "home",
  localNav,
  activeHref,
  className,
  hideThemeToggle = false,
  cta,
}: SiteHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-[999] w-full border-b border-[var(--rd-line)] bg-[var(--rd-bg)]",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-[var(--rd-maxw)] items-center gap-6 px-[var(--rd-pad)]">
        <AppSwitcher currentApp={currentApp} />
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <div className="flex items-center max-lg:hidden">
            {localNav && localNav.length > 0 ? (
              <LocalNav items={localNav} activeHref={activeHref} />
            ) : null}
            <GlobalNav currentApp={currentApp} localNav={localNav} />
          </div>
          {!hideThemeToggle ? <ThemeButton /> : null}
          {cta ? (
            <a href={cta.href} className={twHeader.cta}>
              {cta.label}
            </a>
          ) : null}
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
