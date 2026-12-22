import { Glyph } from "@duyet/components/art/Glyph";
import {
  Blocks,
  BlockText,
  block,
  type Span,
  toneAt,
} from "@duyet/components/editorial/Block";
import { PageHero } from "@duyet/components/editorial/PageHero";
import type { TagCount } from "@duyet/interfaces";
import { getSlug } from "@duyet/libs/getSlug";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { buildListHead } from "@/lib/head";
import { getAllTags } from "@/lib/posts";
import { tw } from "@/lib/tw";

/** Blocks for the biggest topics, in sixths of a row. The rest are words. */
const SPANS: readonly Span[] = [4, 2, 2, 4, 2, 2, 2, 3, 3, 2, 2, 2];

export const Route = createFileRoute("/tags")({
  head: () =>
    buildListHead({
      title: "Topics",
      description: "Browse posts by topics and tags.",
      path: "/tags",
    }),
  loader: async () => ({ tags: await getAllTags() }),
  component: Tags,
});

function byCount(tags: TagCount): [string, number][] {
  return Object.entries(tags).sort(
    ([a, x], [b, y]) => y - x || a.localeCompare(b)
  );
}

function Tags(): ReactElement {
  const { tags } = Route.useLoaderData() as { tags: TagCount };
  const entries = byCount(tags);
  const big = entries.slice(0, SPANS.length);
  const rest = entries.slice(SPANS.length);
  const most = rest[0]?.[1] ?? 1;

  return (
    <div>
      <PageHero title="Topics" lead="Every dot is a post." />

      {entries.length === 0 ? (
        <p className={`${tw.wrap} ${tw.time} pt-8`}>No tags yet.</p>
      ) : (
        <div className={`${tw.wrap} pt-10`}>
          <Blocks aria-label="Biggest topics">
            {big.map(([tag, count], i) => {
              const span = SPANS[i];
              const wide = span > 2;
              return (
                <Link
                  key={tag}
                  {...block({ tone: toneAt(i), span, className: "sm:p-6" })}
                  to="/tag/$tag/"
                  params={{ tag: getSlug(tag) }}
                >
                  <span className="flex items-start justify-between gap-4">
                    <Glyph
                      name="spiral"
                      n={count}
                      className={i === 0 ? "size-28" : "size-16"}
                    />
                    <span className="text-[2rem] leading-none font-medium tracking-[-0.04em]">
                      {count}
                    </span>
                  </span>
                  <BlockText
                    size={i === 0 ? "lg" : wide ? "md" : "sm"}
                    title={tag}
                  />
                </Link>
              );
            })}
          </Blocks>

          {/* The bigger the word, the more posts. */}
          <div
            aria-label="More topics"
            className="flex flex-wrap items-baseline gap-x-5 gap-y-3 pt-12"
          >
            {rest.map(([tag, count]) => (
              <Link
                key={tag}
                to="/tag/$tag/"
                params={{ tag: getSlug(tag) }}
                className="group inline-flex items-baseline gap-1 leading-[1.2] tracking-[-0.025em] text-[var(--rd-text)] no-underline focus-visible:outline-2 focus-visible:outline-[var(--rd-ring)] max-sm:py-1"
                style={{
                  fontSize: `${(0.9375 + 1.3 * (count / most) ** 1.2).toFixed(3)}rem`,
                }}
              >
                <span className="decoration-[var(--rd-text-4)] decoration-1 underline-offset-[4px] group-hover:underline">
                  {tag}
                </span>
                <span className="font-mono text-[0.75rem] tracking-normal text-[var(--rd-text-3)]">
                  {count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
