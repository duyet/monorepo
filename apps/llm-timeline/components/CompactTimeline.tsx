import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useMemo, useRef, useState } from "react";
import { OrgAvatar } from "@/components/org-avatar";
import type { Model } from "@/lib/data";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const LICENSE_DOT: Record<Model["license"], string> = {
  open: "bg-[var(--rd-ok)]",
  closed: "bg-[var(--rd-down)]",
  partial: "bg-[var(--rd-accent)]",
};

export type TimelineEntry =
  | { kind: "year"; year: number; count: number; key: string }
  | { kind: "model"; model: Model; key: string };

export function formatTimelineDate(date: string): string {
  const month = MONTHS[Number(date.slice(5, 7)) - 1];
  const day = Number(date.slice(8, 10));
  if (!month) return date;
  if (!day) return month;
  return `${month} ${day}`;
}

export function buildTimelineEntries(models: Model[]): TimelineEntry[] {
  const sorted = [...models].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    return byDate === 0 ? a.name.localeCompare(b.name) : byDate;
  });
  const counts = new Map<number, number>();
  for (const model of sorted) {
    const year = Number(model.date.slice(0, 4));
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }

  const entries: TimelineEntry[] = [];
  let currentYear = Number.NaN;
  for (const model of sorted) {
    const year = Number(model.date.slice(0, 4));
    if (year !== currentYear) {
      currentYear = year;
      entries.push({
        kind: "year",
        year,
        count: counts.get(year) ?? 0,
        key: `year-${year}`,
      });
    }
    entries.push({
      kind: "model",
      model,
      key: `${model.org}-${model.date}-${model.name}`,
    });
  }
  return entries;
}

const YEAR_HEIGHT = 36;
const ROW_HEIGHT = 32;

export function CompactTimeline({ models }: { models: Model[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const entries = useMemo(() => buildTimelineEntries(models), [models]);

  useEffect(() => {
    const node = parentRef.current;
    if (!node) return;
    const place = () => {
      const rect = node.getBoundingClientRect();
      setScrollMargin(rect.top + window.scrollY);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [entries]);

  const virtualizer = useWindowVirtualizer({
    count: entries.length,
    scrollMargin,
    estimateSize: (index) =>
      entries[index]?.kind === "year" ? YEAR_HEIGHT : ROW_HEIGHT,
    overscan: 12,
  });

  if (entries.length === 0) {
    return (
      <p className="py-8 text-[0.9375rem] text-[var(--rd-text-3)]">
        No models match.
      </p>
    );
  }

  return (
    <div
      ref={parentRef}
      className="relative"
      style={{ height: virtualizer.getTotalSize() }}
    >
      <div
        aria-hidden
        className="absolute bottom-2 left-[3px] top-3 w-px bg-[var(--rd-line)]"
      />
      {virtualizer.getVirtualItems().map((virtualRow) => {
        const entry = entries[virtualRow.index];
        const offset = virtualRow.start - virtualizer.options.scrollMargin;
        return (
          <div
            key={entry.key}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: virtualRow.size,
              transform: `translateY(${offset}px)`,
            }}
          >
            {entry.kind === "year" ? (
              <YearMark year={entry.year} count={entry.count} />
            ) : (
              <ModelRow model={entry.model} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function YearMark({ year, count }: { year: number; count: number }) {
  return (
    <div className="flex h-9 items-end gap-3 pb-1 pl-5">
      <span
        aria-hidden
        className="absolute left-0 top-[1.15rem] h-[7px] w-[7px] rounded-full bg-[var(--rd-text)]"
      />
      <span className="text-[0.9375rem] font-medium leading-none text-[var(--rd-text)]">
        {year}
      </span>
      <span className="font-[family-name:var(--font-mono)] text-[0.75rem] tabular-nums text-[var(--rd-text-3)]">
        {count.toLocaleString()}
      </span>
    </div>
  );
}

function ModelRow({ model }: { model: Model }) {
  const name = (
    <span
      className={`min-w-0 truncate text-[0.9375rem] leading-none text-[var(--rd-text)] ${
        model.type === "milestone" ? "font-medium" : ""
      }`}
    >
      {model.name}
    </span>
  );

  return (
    <div className="flex h-8 items-center gap-2.5 pl-5">
      <span
        aria-hidden
        className={`absolute left-px top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full ${LICENSE_DOT[model.license]}`}
      />
      <time
        dateTime={model.date}
        className="w-14 shrink-0 font-[family-name:var(--font-mono)] text-[0.75rem] tabular-nums text-[var(--rd-text-3)]"
      >
        {formatTimelineDate(model.date)}
      </time>
      <OrgAvatar org={model.org} size="xs" />
      {model.link ? (
        <a
          href={model.link}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 flex-1 truncate text-[0.9375rem] leading-none text-[var(--rd-text)] underline decoration-[var(--rd-text-4)] underline-offset-[3px] hover:decoration-[var(--rd-text)]"
        >
          {model.name}
        </a>
      ) : (
        <span className="min-w-0 flex-1">{name}</span>
      )}
      <span className="hidden w-40 shrink-0 truncate text-right text-[0.75rem] text-[var(--rd-text-3)] sm:block">
        {model.org}
      </span>
      <span className="w-16 shrink-0 text-right font-[family-name:var(--font-mono)] text-[0.75rem] tabular-nums text-[var(--rd-text-2)]">
        {model.params ?? ""}
      </span>
    </div>
  );
}
