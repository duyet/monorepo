const INTERNAL_POST_LINK =
  /href="((?:https?:\/\/blog\.duyet\.net)?\/(?:(?:en\/)?\d{4}\/\d{2}|tag|category|series|note)\/[^"?#]+?)(?:\.html|\/)((?:[?#][^"]*)?)"/g;

/**
 * Point links inside posts at the canonical URL. Older posts link to each
 * other as `.html` or with a trailing slash, and both are redirects.
 */
export function canonicalPostLinks(html: string): string {
  return html.replace(
    INTERNAL_POST_LINK,
    (_, path: string, suffix: string) =>
      `href="${path.replace(/^http:/, "https:")}${suffix}"`
  );
}
