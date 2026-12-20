import { memo } from "react";
import { fallbackColor, type Pattern } from "../lib/patterns";

export const PaletteDots = memo(function PaletteDots({
  palette,
  size = "size-2.5",
}: {
  palette: string[];
  size?: string;
}) {
  return (
    <span aria-hidden="true" className="flex items-center gap-1.5">
      {palette.slice(0, 5).map((hex) => (
        <span
          key={hex}
          title={hex}
          className={`${size} rounded-full border border-black/10 dark:border-white/15`}
          style={{ backgroundColor: hex }}
        />
      ))}
    </span>
  );
});

export const PatternCard = memo(function PatternCard({
  pattern,
  onOpen,
  priority = false,
}: {
  pattern: Pattern;
  onOpen: (pattern: Pattern) => void;
  /** First rows load eagerly so the largest visible image is not delayed. */
  priority?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(pattern)}
      className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-md border border-border bg-card text-left transition duration-200 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span
        className="relative block overflow-hidden"
        style={{ backgroundColor: fallbackColor(pattern.palette) }}
      >
        <img
          src={pattern.thumb}
          alt=""
          width={pattern.width}
          height={pattern.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="block h-auto w-full transition duration-300 group-hover:scale-[1.015]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-10 font-mono text-[10px] uppercase tracking-wider text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <span className="truncate">{pattern.source.name}</span>
          <span>{pattern.rating.score}</span>
        </span>
      </span>
      <span className="flex items-start justify-between gap-3 px-3 py-2.5">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">
            {pattern.title}
          </span>
          <span className="mt-1.5 flex items-center gap-2">
            <PaletteDots palette={pattern.palette} size="size-2" />
            <span className="truncate font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {pattern.tags.slice(0, 2).join(" · ")}
            </span>
          </span>
        </span>
        <span className="mt-0.5 shrink-0 rounded-full border border-border px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
          {pattern.rating.score}
        </span>
      </span>
    </button>
  );
});
