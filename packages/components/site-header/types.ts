import type { ComponentType } from "react";

export type AppIcon = ComponentType<{ className?: string }>;

export type AppKey =
  | "home"
  | "about"
  | "projects"
  | "ls"
  | "blog"
  | "insights"
  | "llm-timeline"
  | "homelab"
  | "photos"
  | "kb"
  | "ai-percentage"
  | "x-algo"
  | "aesthetic"
  | "agents"
  | "burn"
  | "tip"
  | "cv"
  | "html"
  | "mcp"
  | "news";

export type AppCategory = "Personal" | "AI & Data" | "Build" | "Infra";

export interface AppDef {
  key: AppKey;
  name: string;
  href: string;
  subdomain: string;
  Icon: AppIcon;
  category: AppCategory;
  blurb: string;
}

export interface NavMatch {
  app?: AppKey;
  path?: string;
}

export interface GlobalNavChild {
  label: string;
  href: string;
  match: NavMatch;
  Icon?: AppIcon;
}

export interface GlobalNavItem {
  label: string;
  href: string;
  match: NavMatch;
  /** External link opened in a new tab (e.g. ko-fi.com). */
  external?: boolean;
  Icon?: AppIcon;
  children?: GlobalNavChild[];
  /** Only rendered when currentApp matches — excluded even from the home
   * app's "show everything" fallback, unlike a plain `match.app`. */
  onlyApp?: AppKey;
  hideOnApps?: AppKey[];
}

export interface LocalNavItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteHeaderProps {
  /** @deprecated use currentApp instead */
  brand?: string;
  /** @deprecated use currentApp instead */
  brandHref?: string;
  currentApp?: AppKey;
  localNav?: LocalNavItem[];
  activeHref?: string;
  className?: string;
  hideThemeToggle?: boolean;
  /**
   * `slashy` — marketing chrome: wordmark, centered text links, pill CTA.
   * Scoped for apps/home; other apps keep `default`.
   */
  variant?: "default" | "slashy";
  /** Right-side primary CTA (slashy variant). */
  cta?: { label: string; href: string };
}
