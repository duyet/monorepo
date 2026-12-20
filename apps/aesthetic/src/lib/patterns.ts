export type PatternSource =
  | "openverse"
  | "met"
  | "wikimedia"
  | "x"
  | "submission";

export interface PatternSourceInfo {
  kind: PatternSource;
  /** Human-readable collection or provider, e.g. "Openverse · Flickr". */
  name: string;
  /** Landing page of the original item. */
  url: string;
  creator?: string;
  license?: string;
  licenseUrl?: string;
}

export interface PatternRating {
  /** 0–100 overall. */
  score: number;
  /** Sub-scores, each 0–100. */
  resolution: number;
  sharpness: number;
  color: number;
  vintage: number;
  pattern: number;
}

export interface Pattern {
  id: string;
  title: string;
  /** Web-optimized image served from public/. */
  image: string;
  thumb: string;
  width: number;
  height: number;
  /** Dominant colors, most common first, as hex. */
  palette: string[];
  tags: string[];
  source: PatternSourceInfo;
  rating: PatternRating;
  collectedAt: string;
}

export interface PatternsFile {
  generatedAt: string;
  patterns: Pattern[];
}

export type SortKey = "rating" | "newest" | "title" | "resolution";

export interface GalleryFilters {
  query: string;
  source: PatternSource | "all";
  tag: string | "all";
  minScore: number;
  sort: SortKey;
}

export const DEFAULT_FILTERS: GalleryFilters = {
  query: "",
  source: "all",
  tag: "all",
  minScore: 0,
  sort: "rating",
};

export function patternTags(patterns: Pattern[]): string[] {
  const counts = new Map<string, number>();
  for (const p of patterns) {
    for (const tag of p.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag]) => tag);
}

export function filterPatterns(
  patterns: Pattern[],
  filters: GalleryFilters
): Pattern[] {
  const q = filters.query.trim().toLowerCase();
  const filtered = patterns.filter((p) => {
    if (filters.source !== "all" && p.source.kind !== filters.source) {
      return false;
    }
    if (filters.tag !== "all" && !p.tags.includes(filters.tag)) return false;
    if (p.rating.score < filters.minScore) return false;
    if (!q) return true;
    const haystack = [
      p.title,
      p.source.name,
      p.source.creator ?? "",
      ...p.tags,
      ...p.palette,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  return filtered.sort((a, b) => {
    switch (filters.sort) {
      case "newest":
        return b.collectedAt.localeCompare(a.collectedAt);
      case "title":
        return a.title.localeCompare(b.title);
      case "resolution":
        return (
          b.width * b.height - a.width * a.height ||
          b.rating.score - a.rating.score
        );
      default:
        return b.rating.score - a.rating.score;
    }
  });
}

export function aspectRatio(p: Pick<Pattern, "width" | "height">): number {
  return p.width / Math.max(1, p.height);
}

export function formatDimensions(p: Pick<Pattern, "width" | "height">): string {
  return `${p.width} × ${p.height}`;
}

/** Warm paper tone behind an image while it loads, derived from its palette. */
export function fallbackColor(palette: string[]): string {
  return palette[0] ?? "#e7dcc8";
}
