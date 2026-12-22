import type { Post } from "@duyet/interfaces";
import { formatReadingTime } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { tw } from "@/lib/tw";

/**
 * Chapters list shown on a parent post: an ordered set of child posts.
 * Mirrors the `rd-rows` styling used by the series detail page, but each row
 * links to the child's nested URL (/<year>/<month>/<slug>/<child>).
 */
export function Chapters({
  chapters,
  parentSlug,
}: {
  chapters: Post[];
  parentSlug: string;
}) {
  if (chapters.length === 0) return null;

  // parentSlug e.g. "/2026/01/coding-agent"
  const segments = parentSlug.replace(/^\//, "").split("/");
  const [year, month, slug] = segments;
  const hasValidParent = Boolean(year && month && slug);

  if (!hasValidParent) return null;

  return (
    <section className="mx-auto mt-12 max-w-[var(--rd-maxw)] px-[var(--rd-pad)]">
      <p className={`${tw.secTitle} mb-4`}>Chapters</p>
      <div className="rd-rows">
        {chapters.map((child, i) => {
          // child.slug e.g. "/2026/01/coding-agent/claude-code"
          const childSeg = child.slug.split("/").pop() ?? "";
          return (
            <Link
              key={child.slug}
              to="/$year/$month/$slug/$child/"
              params={{ year, month, slug, child: childSeg }}
              className="rd-row cursor-pointer no-underline text-inherit"
              style={{ gridTemplateColumns: "auto 1fr auto" }}
            >
              <span className="font-mono text-[var(--rd-text-3)] text-xs tabular-nums w-5">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="text-[0.9375rem]">{child.title}</span>
                {child.excerpt && (
                  <>
                    <span className="text-[var(--rd-text-3)] mx-1.5">—</span>
                    <span className="text-[var(--rd-text-2)] text-[13px]">
                      {child.excerpt}
                    </span>
                  </>
                )}
              </span>
              <span className="flex items-center gap-2 shrink-0 ml-2">
                {child.readingTime && (
                  <span className="font-mono text-[var(--rd-text-3)] text-[11px]">
                    {formatReadingTime(child.readingTime)}
                  </span>
                )}
                <ArrowRight size={15} className="text-[var(--rd-text-4)]" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
