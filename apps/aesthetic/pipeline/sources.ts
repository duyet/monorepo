/**
 * Image sources for the aesthetic pipeline.
 *
 * Every source returns candidates with a direct image URL plus attribution
 * (creator, license, landing page) so the gallery can credit the original.
 * X/Twitter is intentionally absent: its syndication endpoints refuse
 * unauthenticated clients, so X posts are kept as seed links in
 * src/data/sources.json until a logged-in collector is available.
 */
import type { PatternSourceInfo } from "../src/lib/patterns";

export interface Candidate {
  title: string;
  imageUrl: string;
  pageUrl: string;
  width?: number;
  height?: number;
  source: PatternSourceInfo;
  query: string;
}

const USER_AGENT = "duyet-aesthetic/0.1 (+https://aesthetic.duyet.net)";

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  return (await res.json()) as T;
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ---------------------------------- Openverse --------------------------------- */

interface OpenverseResult {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  foreign_landing_url: string;
  creator?: string;
  license: string;
  license_url?: string;
  width?: number;
  height?: number;
  source?: string;
}

interface OpenverseResponse {
  results: OpenverseResult[];
}

/** Openverse indexes openly licensed media (Flickr, museums, Rawpixel, …). */
export async function searchOpenverse(
  query: string,
  limit: number
): Promise<Candidate[]> {
  const params = new URLSearchParams({
    q: query,
    page_size: String(limit),
    license: "cc0,pdm,by,by-sa",
    mature: "false",
    extension: "jpg,png,webp",
  });
  const data = await getJson<OpenverseResponse>(
    `https://api.openverse.org/v1/images/?${params}`
  );
  return data.results
    .filter((r) => (r.width ?? 0) >= 800)
    .map((r) => ({
      title: r.title || query,
      imageUrl: r.url,
      pageUrl: r.foreign_landing_url,
      width: r.width,
      height: r.height,
      source: {
        kind: "openverse",
        name: `Openverse${r.source ? ` · ${r.source}` : ""}`,
        url: r.foreign_landing_url,
        creator: r.creator,
        license: r.license.toUpperCase(),
        licenseUrl: r.license_url,
      },
      query,
    }));
}

/* ------------------------------- The Met Museum ------------------------------- */

interface MetSearch {
  total: number;
  objectIDs: number[] | null;
}

interface MetObject {
  objectID: number;
  title?: string;
  primaryImage?: string;
  primaryImageSmall?: string;
  artistDisplayName?: string;
  objectURL?: string;
  isPublicDomain?: boolean;
  objectDate?: string;
  medium?: string;
}

/** The Met's open-access API: public-domain works, no key required. */
export async function searchMet(
  query: string,
  limit: number
): Promise<Candidate[]> {
  const search = await getJson<MetSearch>(
    `https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=${encodeURIComponent(query)}&hasImages=true&limit=${limit}`
  );
  const ids = (search.objectIDs ?? []).slice(0, limit);
  const objects = await Promise.all(
    ids.map((id) =>
      getJson<MetObject>(
        `https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`
      ).catch(() => null)
    )
  );

  return objects.flatMap((o): Candidate[] => {
    if (!o?.isPublicDomain) return [];
    const imageUrl = o.primaryImageSmall || o.primaryImage;
    if (!imageUrl) return [];
    const pageUrl =
      o.objectURL ??
      `https://www.metmuseum.org/art/collection/search/${o.objectID}`;
    return [
      {
        title: o.title || query,
        imageUrl,
        pageUrl,
        source: {
          kind: "met",
          name: "The Met · Open Access",
          url: pageUrl,
          creator: o.artistDisplayName || undefined,
          license: "CC0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
        },
        query,
      },
    ];
  });
}

/* ------------------------------- Wikimedia Commons ------------------------------ */

interface CommonsImageInfo {
  thumburl?: string;
  url: string;
  width: number;
  height: number;
  descriptionurl: string;
  extmetadata?: Record<string, { value: string }>;
}

interface CommonsResponse {
  query?: {
    pages?: Record<string, { title: string; imageinfo?: CommonsImageInfo[] }>;
  };
}

/** Wikimedia Commons search over bitmap files, with license metadata. */
export async function searchWikimedia(
  query: string,
  limit: number
): Promise<Candidate[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: "6",
    gsrlimit: String(limit),
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: "1600",
  });
  const data = await getJson<CommonsResponse>(
    `https://commons.wikimedia.org/w/api.php?${params}`
  );
  const pages = Object.values(data.query?.pages ?? {});

  return pages.flatMap((page): Candidate[] => {
    const info = page.imageinfo?.[0];
    if (!info) return [];
    const meta = info.extmetadata ?? {};
    const license = stripHtml(meta.LicenseShortName?.value ?? "See Commons");
    const artist = stripHtml(meta.Artist?.value ?? "");
    return [
      {
        title: page.title.replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, ""),
        imageUrl: info.thumburl || info.url,
        pageUrl: info.descriptionurl,
        width: info.width,
        height: info.height,
        source: {
          kind: "wikimedia",
          name: "Wikimedia Commons",
          url: info.descriptionurl,
          creator: artist || undefined,
          license,
          licenseUrl: info.descriptionurl,
        },
        query,
      },
    ];
  });
}

export const SEARCHERS = {
  openverse: searchOpenverse,
  met: searchMet,
  wikimedia: searchWikimedia,
} as const;

export type SourceKind = keyof typeof SEARCHERS;
