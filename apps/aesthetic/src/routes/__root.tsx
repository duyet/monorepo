import { tw } from "@duyet/components/editorial/tw";
import "../styles.css";

import {
  duyetFaviconHeadLinks,
  duyetFontHeadLinks,
  SiteFooter,
  SiteHeader,
  THEME_BOOT_SCRIPT,
} from "@duyet/components";
import Analytics from "@duyet/components/Analytics";
import { ArtBackground } from "@duyet/components/editorial/ArtBackground";
import ThemeProvider from "@duyet/components/ThemeProvider";
import { ogHeadLinks, ogMeta } from "@duyet/config/og";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../lib/site";

const SITE_OG_IMAGE = `${SITE_URL}/og.png`;

function NotFoundComponent() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="text-center">
        <h1 className={tw.pageTitle}>404</h1>
        <p className="mt-2 text-muted-foreground">Page not found</p>
        <Link to="/" className="mt-4 inline-block text-sm underline">
          Back to the archive
        </Link>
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
      { title: `${SITE_TITLE} | duyet.net` },
      { name: "description", content: SITE_DESCRIPTION },
      ...ogMeta({
        url: SITE_URL,
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
        image: SITE_OG_IMAGE,
        imageAlt: SITE_TITLE,
      }),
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
    ],
    links: [
      ...duyetFontHeadLinks(),
      ...ogHeadLinks({ url: SITE_URL }),
      ...duyetFaviconHeadLinks(),
      { rel: "sitemap", type: "application/xml", href: "/sitemap.xml" },
      {
        rel: "alternate",
        type: "application/json",
        href: "/data/catalog.json",
        title: "Image catalog",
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
          <ArtBackground />
          <div className="flex min-h-dvh flex-col text-foreground">
            <a
              href="#main"
              className="sr-only z-[1000] rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
            >
              Skip to content
            </a>
            <SiteHeader currentApp="aesthetic" />
            {/* No z-index: lets the fixed lightbox stack above the sticky header (z-999). */}
            <main id="main" className="relative flex flex-1 flex-col">
              <Outlet />
            </main>
            <SiteFooter />
          </div>
        </ThemeProvider>
        <Analytics />
        <Scripts />
      </body>
    </html>
  );
}
