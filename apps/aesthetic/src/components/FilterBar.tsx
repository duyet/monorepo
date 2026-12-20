import type { GalleryFilters, PatternSource, SortKey } from "../lib/patterns";

const SOURCE_LABELS: Record<PatternSource | "all", string> = {
  all: "All sources",
  openverse: "Openverse",
  met: "The Met",
  wikimedia: "Wikimedia",
  x: "From X",
  submission: "Submissions",
};

const SORTS: { value: SortKey; label: string }[] = [
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest" },
  { value: "resolution", label: "Largest" },
  { value: "title", label: "A–Z" },
];

export function FilterBar({
  filters,
  onChange,
  tags,
  sources,
  total,
  shown,
}: {
  filters: GalleryFilters;
  onChange: (next: GalleryFilters) => void;
  tags: string[];
  sources: (PatternSource | "all")[];
  total: number;
  shown: number;
}) {
  return (
    <div className="border-b border-border bg-background/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search patterns</span>
          <input
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Search patterns, colors, sources…"
            className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by source"
            className="flex flex-wrap gap-1"
          >
            {sources.map((source) => (
              <button
                key={source}
                type="button"
                aria-pressed={filters.source === source}
                onClick={() => onChange({ ...filters, source })}
                className={`min-h-10 rounded-full border px-3 py-1.5 text-xs transition ${
                  filters.source === source
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {SOURCE_LABELS[source]}
              </button>
            ))}
          </div>

          <label className="flex min-h-9 items-center gap-2 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground">
            Min
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={filters.minScore}
              aria-label="Minimum score"
              onChange={(e) =>
                onChange({ ...filters, minScore: Number(e.target.value) })
              }
              className="w-20 accent-[var(--accent)]"
            />
            <span className="w-6 tabular-nums">{filters.minScore}</span>
          </label>

          <select
            value={filters.sort}
            onChange={(e) =>
              onChange({ ...filters, sort: e.target.value as SortKey })
            }
            className="min-h-9 rounded-md border border-border bg-card px-2 py-1.5 text-xs outline-none focus:border-ring"
            aria-label="Sort"
          >
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort.label}
              </option>
            ))}
          </select>

          <select
            value={filters.tag}
            onChange={(e) => onChange({ ...filters, tag: e.target.value })}
            className="min-h-9 max-w-[140px] rounded-md border border-border bg-card px-2 py-1.5 text-xs outline-none focus:border-ring"
            aria-label="Tag"
          >
            <option value="all">All motifs</option>
            {tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <span
            role="status"
            className="ml-auto font-mono text-[11px] tabular-nums text-muted-foreground"
          >
            {shown}/{total}
          </span>
        </div>
      </div>
    </div>
  );
}
