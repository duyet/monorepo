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
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../lib/scoring";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold">404</h1>
        <p className="mt-2 text-muted-foreground">Page not found</p>
        <a href="/" className="mt-4 inline-block text-sm underline">
          Go home
        </a>
      </div>
    </div>
  );
}

const ogImage = `${SITE_URL}/og.png`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "robots", content: "follow, index" },
      { title: `${SITE_TITLE} | duyet.net` },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "duyet.net" },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: ogImage },
      { property: "og:image:alt", content: SITE_TITLE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: ogImage },
      { name: "twitter:creator", content: "@_duyet" },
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
      { rel: "canonical", href: SITE_URL },
      ...duyetFaviconHeadLinks(),
      { rel: "sitemap", type: "application/xml", href: "/sitemap.xml" },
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
          <ArtBackground art="weather" />
          <div className="min-h-screen text-foreground">
            <SiteHeader
              currentApp="x-algo"
              localNav={[
                { label: "Pipeline", href: "/#pipeline" },
                { label: "Score", href: "/#score" },
                { label: "Weights", href: "/#weights" },
                { label: "Playbook", href: "/#playbook" },
              ]}
            />
            <main className="relative z-10">
              <div className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pb-20">
                <Outlet />
              </div>
            </main>
            <SiteFooter art="weather" />
          </div>
        </ThemeProvider>
        <Analytics />
        <Scripts />
      </body>
    </html>
  );
}
