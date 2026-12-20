/**
 * Collect media from the seeded X posts.
 *
 * X blocks unauthenticated scraping, but public embed mirrors expose the
 * tweet JSON, including the pbs.twimg.com media URLs, which download fine.
 * Only posts listed in src/data/sources.json are fetched.
 */
import type { Candidate } from "./sources";

const USER_AGENT = "duyet-aesthetic/0.1 (+https://aesthetic.duyet.net)";

interface VxMedia {
  url: string;
  type: string;
  altText?: string;
  width?: number;
  height?: number;
}

interface VxResponse {
  mediaURLs?: string[];
  media_extended?: VxMedia[];
  user_name?: string;
  user_screen_name?: string;
  text?: string;
}

function largeImage(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.endsWith("twimg.com")) {
      parsed.searchParams.set("name", "large");
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export async function fetchXMedia(postUrl: string): Promise<Candidate[]> {
  const path = postUrl.replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//, "");
  const res = await fetch(`https://api.vxtwitter.com/${path}`, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const data = (await res.json()) as VxResponse;

  const handle = data.user_screen_name ?? "unknown";
  const caption = data.text?.trim();
  // A bare t.co link makes a poor gallery title; fall back to the handle.
  const hasCaption = Boolean(caption && !/^https?:\/\/\S+$/.test(caption));
  const media: VxMedia[] = data.media_extended
    ? data.media_extended.filter((m) => m.type === "image")
    : (data.mediaURLs ?? []).map((url) => ({ url, type: "image" }));

  return media.map((m, index) => ({
    title:
      m.altText?.trim() ||
      (hasCaption && caption
        ? `${caption.slice(0, 70)} (${index + 1}/${media.length})`
        : `@${handle} · photo ${index + 1}`),
    imageUrl: largeImage(m.url),
    // Unique per photo; ingest dedupes on this URL.
    pageUrl: `${postUrl}/photo/${index + 1}`,
    width: m.width,
    height: m.height,
    source: {
      kind: "x",
      name: `X · @${handle}`,
      url: postUrl,
      creator: data.user_name || `@${handle}`,
      license: "© the author",
    },
    query: "x-seed",
  }));
}
