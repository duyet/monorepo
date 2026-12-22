/** Non-blocking font stylesheets. Do not `@import` these from CSS. */
const GEIST =
  "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;800&family=Geist+Mono:wght@400;500&display=swap";

export function duyetFontHeadLinks(): Array<{
  rel: string;
  href: string;
  crossOrigin?: "anonymous";
}> {
  return [
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    {
      rel: "preconnect",
      href: "https://fonts.gstatic.com",
      crossOrigin: "anonymous",
    },
    { rel: "stylesheet", href: GEIST },
  ];
}
