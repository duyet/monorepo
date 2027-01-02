import "../../app/globals.css";

import Analytics from "@duyet/components/Analytics";
import { duyetFaviconHeadLinks } from "@duyet/components/brand/duyet-logo";
import { duyetFontHeadLinks } from "@duyet/components/brand/fonts";
import { SiteFooter } from "@duyet/components/SiteFooter";
import { SiteHeader } from "@duyet/components/site-header/SiteHeader";
import ThemeProvider, {
  THEME_BOOT_SCRIPT,
} from "@duyet/components/ThemeProvider";
import { ogMeta } from "@duyet/config/og";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import {
  OG_INDEX_CARD,
  OG_SITE_DESCRIPTION,
  OG_SITE_NAME,
  OG_TWITTER_CREATOR,
  ogAbsolute,
} from "@/lib/og";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="mb-4 text-xs text-muted-foreground">404</p>
        <h1 className="mb-3 text-3xl font-medium tracking-[-0.025em] text-foreground">
          Page not found
        </h1>
        <p className="mb-8 text-sm text-muted-foreground">
          The page you're looking for has moved or never existed.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a
            href="/"
            className="text-sm font-medium text-foreground underline decoration-border decoration-1 underline-offset-4 transition-colors hover:text-muted-foreground"
          >
            Back to blog
          </a>
          <span aria-hidden className="text-muted-foreground">
            ·
          </span>
          <a
            href="https://duyet.net"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            duyet.net
          </a>
        </div>
      </div>
    </div>
  );
}

const SITE_URL = "https://blog.duyet.net";
const SITE_TITLE = "Tôi là Duyệt";
const SITE_DESCRIPTION = OG_SITE_DESCRIPTION;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "robots", content: "follow, index" },
      { title: `${SITE_TITLE} | blog.duyet.net` },
      { name: "description", content: SITE_DESCRIPTION },
      // The site-wide card: the "minimal hairline" type-only style, written by
      // scripts/generate-og.ts. `meta` dedups by property/name with the deepest
      // match winning, so post routes correctly override this og:image.
      ...ogMeta({
        url: SITE_URL,
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
        image: ogAbsolute(OG_INDEX_CARD),
        siteName: OG_SITE_NAME,
        creator: OG_TWITTER_CREATOR,
      }),
    ],
    links: [
      ...duyetFontHeadLinks(),
      ...duyetFaviconHeadLinks(),
      // No canonical here on purpose: `links` are concatenated across all
      // matched routes with no dedup, so a root-level canonical would emit a
      // second, wrong canonical on every post page. The index route owns it.
      {
        rel: "alternate",
        type: "application/rss+xml",
        href: "/rss.xml",
        title: "Tôi là Duyệt - RSS Feed",
      },
    ],
  }),
  notFoundComponent: NotFoundComponent,
  component: RootComponent,
});

function RootComponent() {
  // Article loaders say which language they hold. The rest of the site is English.
  const lang = useRouterState({
    select: (state) =>
      state.matches
        .map(
          (match) =>
            (match.loaderData as { contentLang?: "vi" | "en" } | undefined)
              ?.contentLang
        )
        .find(Boolean) ?? "en",
  });

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <SiteHeader currentApp="blog" />
          <main className="min-h-[70vh]">
            <Outlet />
          </main>
          <SiteFooter art="library" referralSource="blog.duyet.net" />
          <Analytics />
          <ServiceWorkerRegister />
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
