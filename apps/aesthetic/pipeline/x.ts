/**
 * Collect media from the seeded X posts.
 *
 * X blocks unauthenticated scraping, but public embed mirrors expose the
 * tweet JSON, including the pbs.twimg.com media URLs, which download fine.
 * Only posts listed in src/data/sources.json are fetched.
 */
import type { Candidate } from "./sources";

const USER_AGENT = "duyet-aesthetic/0.1 (+https://aesthetic.duyet.net)";

export interface VxMedia {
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

interface FxPhoto {
  url: string;
  altText?: string;
  width?: number;
  height?: number;
}

interface FxResponse {
  tweet?: {
    text?: string;
    author?: { screen_name?: string; name?: string };
    media?: { photos?: FxPhoto[] };
  };
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

/** fxtwitter exposes the same media under a different shape. */
async function fetchFromFx(path: string): Promise<VxResponse | null> {
  try {
    const data = await getJson<FxResponse>(`https://api.fxtwitter.com/${path}`);
    const tweet = data.tweet;
    if (!tweet) return null;
    return {
      user_screen_name: tweet.author?.screen_name,
      user_name: tweet.author?.name,
      text: tweet.text,
      media_extended: (tweet.media?.photos ?? []).map((photo) => ({
        url: photo.url,
        type: "image",
        altText: photo.altText,
        width: photo.width,
        height: photo.height,
      })),
    };
  } catch {
    return null;
  }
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

/**
 * Normalize every media URL to its largest variant and keep the first of each.
 * A mirror can list the same photo twice (or once per size); ingest would only
 * pay for the duplicate download.
 */
export function dedupeMedia(media: VxMedia[]): VxMedia[] {
  const seen = new Set<string>();
  const out: VxMedia[] = [];
  for (const item of media) {
    const url = largeImage(item.url);
    if (seen.has(url)) continue;
    seen.add(url);
    out.push({ ...item, url });
  }
  return out;
}

export async function fetchXMedia(postUrl: string): Promise<Candidate[]> {
  const path = postUrl.replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//, "");
  // vxtwitter is the primary mirror; fxtwitter covers its rate limits.
  let data: VxResponse | null = null;
  try {
    data = await getJson<VxResponse>(`https://api.vxtwitter.com/${path}`);
  } catch {
    data = await fetchFromFx(path);
  }
  if (!data) throw new Error(`no mirror returned media for ${postUrl}`);

  const handle = data.user_screen_name ?? "unknown";
  const caption = data.text?.trim();
  // A bare t.co link makes a poor gallery title; fall back to the handle.
  const hasCaption = Boolean(caption && !/^https?:\/\/\S+$/.test(caption));
  const media = dedupeMedia(
    data.media_extended
      ? data.media_extended.filter((m) => m.type === "image")
      : (data.mediaURLs ?? []).map((url) => ({ url, type: "image" }))
  );

  return media.map((m, index) => ({
    title:
      m.altText?.trim() ||
      (hasCaption && caption
        ? `${caption.slice(0, 70)} (${index + 1}/${media.length})`
        : `@${handle} · photo ${index + 1}`),
    imageUrl: m.url,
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
