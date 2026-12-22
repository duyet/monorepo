import "../globals.css";
import { ArtBackground } from "@duyet/components/editorial/ArtBackground";
import "../animations.css";

import {
  duyetFaviconHeadLinks,
  duyetFontHeadLinks,
  SiteFooter,
  SiteHeader,
  THEME_BOOT_SCRIPT,
} from "@duyet/components";
import Analytics from "@duyet/components/Analytics";
import ThemeProvider from "@duyet/components/ThemeProvider";
import { ogHeadLinks, ogMeta } from "@duyet/config/og";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ogImageUrl, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/og";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-4 text-6xl font-bold text-foreground">404</h1>
        <h2 className="mb-4 text-[0.9375rem] font-medium text-foreground">
          Page not found
        </h2>
        <p className="mb-8 text-sm text-muted-foreground">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button asChild size="lg">
            <a href="/">Go to timeline</a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a
              href="https://duyet.net"
              target="_blank"
              rel="noopener noreferrer"
            >
              duyet.net
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "robots", content: "follow, index" },
      {
        name: "theme-color",
        content: "#ffffff",
        media: "(prefers-color-scheme: light)",
      },
      {
        name: "theme-color",
        content: "#0a0a0a",
        media: "(prefers-color-scheme: dark)",
      },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      // Was borrowing a screenshot from another app; now points at this app's own
      // generated card (see scripts/generate-og.ts).
      ...ogMeta({
        url: "https://llm-timeline.duyet.net/",
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
        image: ogImageUrl("index"),
      }),
    ],
    links: [
      ...duyetFontHeadLinks(),
      ...ogHeadLinks({ url: "https://llm-timeline.duyet.net/" }),
      ...duyetFaviconHeadLinks(),
      {
        rel: "alternate",
        type: "application/rss+xml",
        href: "/rss.xml",
        title: "LLM Timeline - RSS Feed",
      },
    ],
  }),
  notFoundComponent: NotFoundComponent,
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          <ArtBackground art="iznik" />
          <div className="min-h-screen overflow-x-hidden text-foreground">
            <SiteHeader currentApp="llm-timeline" />
            <main className="relative z-10">
              <div className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pb-16 pt-6">
                <Outlet />
              </div>
            </main>
            <SiteFooter art="iznik" />
          </div>
        </ThemeProvider>
        <Analytics />
        <Scripts />
      </body>
    </html>
  );
}
