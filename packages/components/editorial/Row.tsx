import type { ReactNode } from "react";
import { tw } from "./tw";

/**
 * Cells of a borderless list row. The caller owns the anchor (with tw.row)
 * and its grid-cols; omit lead or meta to drop that column.
 */
export function Row({
  lead,
  title,
  desc,
  meta,
  layout = "inline",
  mono = false,
}: {
  lead?: ReactNode;
  title: ReactNode;
  desc?: ReactNode;
  meta?: ReactNode;
  layout?: "inline" | "stacked";
  mono?: boolean;
}) {
  const titleClass = mono
    ? "font-[family-name:var(--font-mono)] text-[0.8125rem] font-semibold text-[var(--rd-text)] group-hover:text-[var(--rd-accent-ink)]"
    : tw.rowTitle;
  return (
    <>
      {lead !== undefined ? <span className={tw.rowLead}>{lead}</span> : null}
      {layout === "inline" ? (
        <span className="min-w-0 md:truncate">
          <span className={`${titleClass} max-md:line-clamp-2`}>{title}</span>
          {desc ? (
            <>
              <span className="mx-1.5 text-[var(--rd-text-4)] max-md:hidden">
                —
              </span>
              <span
                className={`${tw.rowDesc} max-md:mt-0.5 max-md:block max-md:truncate`}
              >
                {desc}
              </span>
            </>
          ) : null}
        </span>
      ) : (
        <span className="min-w-0">
          <span className={`block ${titleClass}`}>{title}</span>
          {desc ? (
            <span className={`mt-0.5 line-clamp-2 ${tw.rowDesc}`}>{desc}</span>
          ) : null}
        </span>
      )}
      {meta !== undefined ? (
        <span className={`${tw.rowMeta} max-sm:hidden`}>{meta}</span>
      ) : null}
    </>
  );
}
