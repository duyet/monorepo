import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { FilterBar } from "../components/FilterBar";
import { Lightbox } from "../components/Lightbox";
import { PatternCard } from "../components/PatternCard";
import patternsData from "../data/patterns.json";
import sourcesData from "../data/sources.json";
import {
  DEFAULT_FILTERS,
  filterPatterns,
  patternTags,
  type GalleryFilters,
  type Pattern,
  type PatternSource,
  type PatternsFile,
  type SortKey,
} from "../lib/patterns";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/site";

const data = patternsData as PatternsFile;

const SOURCE_VALUES: (PatternSource | "all")[] = [
  "all",
  "openverse",
  "met",
  "wikimedia",
  "x",
  "submission",
];
const SORT_VALUES: SortKey[] = ["rating", "newest", "title", "resolution"];

// The seeded X posts are the artist's own picks, so the bare URL opens on that
// view when their images exist. Everything else stays one filter click away.
const DEFAULT_SOURCE: PatternSource | "all" = data.patterns.some(
  (p) => p.source.kind === "x"
)
  ? "x"
  : "all";

/** Filters live in the URL, so a view can be shared and survives a reload. */
export interface GallerySearch {
  q?: string;
  source?: PatternSource | "all";
  tag?: string;
  min?: number;
  sort?: SortKey;
}

function parseSearch(input: Record<string, unknown>): GallerySearch {
  const search: GallerySearch = {};
  if (typeof input.q === "string" && input.q) search.q = input.q;
  if (
    typeof input.source === "string" &&
    SOURCE_VALUES.includes(input.source as PatternSource | "all")
  ) {
    search.source = input.source as PatternSource | "all";
  }
  if (typeof input.tag === "string" && input.tag !== "all") {
    search.tag = input.tag;
  }
  const min = Number(input.min);
  if (Number.isFinite(min) && min > 0) {
    search.min = Math.min(100, Math.round(min));
  }
  if (
    typeof input.sort === "string" &&
    SORT_VALUES.includes(input.sort as SortKey)
  ) {
    search.sort = input.sort as SortKey;
  }
  return search;
}

function toFilters(search: GallerySearch): GalleryFilters {
  return {
    ...DEFAULT_FILTERS,
    query: search.q ?? "",
    source: search.source ?? DEFAULT_SOURCE,
    tag: search.tag ?? "all",
    minScore: search.min ?? 0,
    sort: search.sort ?? "rating",
  };
}

/** Writes only non-default values, so the clean URL keeps the seeded default. */
function toSearch(filters: GalleryFilters): GallerySearch {
  const search: GallerySearch = {};
  if (filters.query) search.q = filters.query;
  if (filters.source !== DEFAULT_SOURCE) search.source = filters.source;
  if (filters.tag !== "all") search.tag = filters.tag;
  if (filters.minScore > 0) search.min = filters.minScore;
  if (filters.sort !== "rating") search.sort = filters.sort;
  return search;
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => parseSearch(search),
  head: () => ({
    meta: [
      { title: `${SITE_TITLE} | duyet.net` },
      { name: "description", content: SITE_DESCRIPTION },
    ],
  }),
  component: Page,
});

function Page() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filters = useMemo(() => toFilters(search), [search]);
  const setFilters = useCallback(
    (next: GalleryFilters) => {
      navigate({ search: toSearch(next), replace: true, resetScroll: false });
    },
    [navigate]
  );
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const patterns = data.patterns;
  const tags = useMemo(() => patternTags(patterns), [patterns]);
  const sources = useMemo(() => {
    const present = new Set(patterns.map((p) => p.source.kind));
    return SOURCE_VALUES.filter(
      (s) => s === "all" || present.has(s as PatternSource)
    );
  }, [patterns]);

  const visible = useMemo(
    () => filterPatterns(patterns, filters),
    [patterns, filters]
  );
  const average =
    patterns.length === 0
      ? 0
      : Math.round(
          patterns.reduce((sum, p) => sum + p.rating.score, 0) / patterns.length
        );

  const open = useCallback(
    (pattern: Pattern) => {
      const index = visible.findIndex((p) => p.id === pattern.id);
      if (index >= 0) setOpenIndex(index);
    },
    [visible]
  );
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) => {
        if (current === null || visible.length === 0) return current;
        return (current + delta + visible.length) % visible.length;
      });
    },
    [visible]
  );
  const close = useCallback(() => setOpenIndex(null), []);
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);

  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pb-10 sm:pt-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            aesthetic.duyet.net · collected & rated
          </p>
          <h1 className="font-display mt-4 max-w-4xl text-balance text-4xl leading-[1.04] sm:text-6xl">
            The vintage pattern archive
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            Textile motifs, ornamental wallpapers and folk backgrounds, pulled
            from open collections by a small pipeline, scored on resolution,
            sharpness, color, vintage palette and pattern repeat. Every image
            keeps its source and license.
          </p>
          <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-wider">
            <div className="flex items-baseline gap-2">
              <dt className="order-2 text-muted-foreground">patterns</dt>
              <dd className="order-1 font-display text-2xl normal-case tracking-normal">
                {patterns.length}
              </dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="order-2 text-muted-foreground">avg score</dt>
              <dd className="order-1 font-display text-2xl normal-case tracking-normal">
                {average}
              </dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="order-2 text-muted-foreground">collections</dt>
              <dd className="order-1 font-display text-2xl normal-case tracking-normal">
                {
                  new Set(patterns.map((p) => p.source.name.split(" · ")[0]))
                    .size
                }
              </dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="order-2 text-muted-foreground">seeds queued</dt>
              <dd className="order-1 font-display text-2xl normal-case tracking-normal">
                {sourcesData.xPosts.length + sourcesData.images.length}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        tags={tags}
        sources={sources}
        total={patterns.length}
        shown={visible.length}
      />

      <section className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {visible.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-center">
            <p className="font-display text-2xl">Nothing matches that yet.</p>
            <p className="text-sm text-muted-foreground">
              Loosen the filters, or{" "}
              <Link to="/contribute" className="underline underline-offset-4">
                send in a new source
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
            {visible.map((pattern, index) => (
              <PatternCard
                key={pattern.id}
                pattern={pattern}
                onOpen={open}
                priority={index < 4}
              />
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-border bg-card/50">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl">
              Found a pattern worth keeping?
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Send a link, open a pull request, or let an agent submit it over
              MCP. Everything lands in one reviewable sources file.
            </p>
          </div>
          <Link
            to="/contribute"
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Contribute a source →
          </Link>
        </div>
      </section>

      <Lightbox
        pattern={openIndex === null ? null : (visible[openIndex] ?? null)}
        index={openIndex ?? 0}
        total={visible.length}
        onClose={close}
        onPrev={prev}
        onNext={next}
      />
    </>
  );
}
