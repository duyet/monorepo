import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artAt } from "@duyet/components/art/arts";
import { BlockText } from "@duyet/components/editorial/Block";
import { PageHero } from "@duyet/components/editorial/PageHero";
import type { Series } from "@duyet/interfaces";
import {
  createFileRoute,
  Link,
  Outlet,
  useMatches,
} from "@tanstack/react-router";
import type { CSSProperties, ReactElement } from "react";
import { buildListHead } from "@/lib/head";
import { buildTree } from "@/lib/post-tree";
import { getAllSeries } from "@/lib/posts";
import { tw } from "@/lib/tw";

// `head({ matches })` narrows each `routeId` to this route's own id, so the
// comparison is widened to `string` — the same match list the component reads
// through `useMatches()`.
const CHILD_ROUTE_ID = "/series/$slug" as string;

function hasSeriesChild(matches: ReadonlyArray<{ routeId: string }>): boolean {
  return matches.some((match) => match.routeId === CHILD_ROUTE_ID);
}

export const Route = createFileRoute("/series")({
  head: ({ matches }) => {
    // `/series/$slug` renders through this route's <Outlet/>, so both heads
    // land on one document — and `links` are concatenated with no dedup, which
    // would give the child page two canonicals. Stand aside when a child is
    // matched; it owns the card.
    if (hasSeriesChild(matches)) return {};
    return buildListHead({
      title: "Series",
      description: "Blog post series.",
      path: "/series",
    });
  },
  loader: async () => {
    const seriesList = await getAllSeries();
    return { seriesList };
  },
  component: SeriesPage,
});

interface SeriesCard {
  series: Series;
  count: number;
  firstYear: number;
  lastYear: number;
  latest: Series["posts"][number] | undefined;
  cover: string | undefined;
  firstTitles: string[];
}

function toCard(series: Series): SeriesCard {
  const byDate = [...series.posts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latest = byDate[0];
  const oldest = byDate[byDate.length - 1];
  const tree = buildTree(series.posts);
  return {
    series,
    count: tree.length,
    firstYear: oldest ? new Date(oldest.date).getFullYear() : 0,
    lastYear: latest ? new Date(latest.date).getFullYear() : 0,
    latest,
    cover: byDate.find((post) => post.thumbnail?.trim())?.thumbnail?.trim(),
    firstTitles: tree.slice(0, 5).map((node) => node.post.title),
  };
}

function SeriesPage(): ReactElement {
  const hasChild = hasSeriesChild(useMatches());
  const { seriesList } = Route.useLoaderData() as { seriesList: Series[] };
  if (hasChild) return <Outlet />;

  const cards = seriesList
    .map(toCard)
    .sort(
      (a, b) =>
        new Date(b.latest?.date ?? 0).getTime() -
        new Date(a.latest?.date ?? 0).getTime()
    );
  const postCount = cards.reduce((sum, card) => sum + card.count, 0);

  return (
    <div>
      <PageHero
        word="series"
        lead={`${cards.length} subjects, start to finish. ${postCount} posts to read in order.`}
      />

      <div className={`${tw.wrap} grid gap-2 pt-10`} aria-label="All series">
        {cards.map(
          (
            { series, count, firstYear, lastYear, latest, cover, firstTitles },
            i
          ) => {
            const style: CSSProperties = {
              animationDelay: `${Math.min(i, 12) * 40}ms`,
            };
            const titles = firstTitles.slice(0, i === 0 ? 5 : 3);
            const span =
              firstYear === lastYear
                ? `${lastYear}`
                : `${firstYear} to ${lastYear}`;
            return (
              <article
                key={series.slug}
                className="editorial-enter group relative grid bg-[var(--rd-surface)] sm:grid-cols-[200px_minmax(0,1fr)]"
                style={style}
              >
                {cover ? (
                  <img
                    src={cover}
                    alt=""
                    loading="lazy"
                    className="h-36 w-full object-cover sm:h-full"
                  />
                ) : (
                  <ArtCanvas
                    art={artAt(i)}
                    play="hover"
                    className="h-36 sm:h-full"
                  />
                )}
                <div className="min-w-0 p-5 sm:p-6">
                  <BlockText
                    as="h2"
                    label={`${count} ${count === 1 ? "post" : "posts"} · ${span}`}
                    title={
                      <Link
                        to="/series/$slug/"
                        params={{ slug: series.slug }}
                        className="text-inherit no-underline decoration-[var(--rd-text-4)] decoration-1 underline-offset-[4px] after:absolute after:inset-0 group-hover:underline focus-visible:outline-2 focus-visible:outline-[var(--rd-ring)]"
                      >
                        {series.name}
                      </Link>
                    }
                  />
                  {titles.length > 0 ? (
                    <ol className="m-0 mt-4 list-none p-0 text-[0.8125rem] leading-[1.8] text-[var(--rd-text-2)]">
                      {titles.map((title, n) => (
                        <li key={title} className="flex gap-2.5">
                          <span className="font-mono text-[0.75rem] text-[var(--rd-text-3)]">
                            {String(n + 1).padStart(2, "0")}
                          </span>
                          <span className="truncate">{title}</span>
                        </li>
                      ))}
                      {count > titles.length ? (
                        <li className="text-[var(--rd-text-3)]">
                          + {count - titles.length} more
                        </li>
                      ) : null}
                    </ol>
                  ) : latest ? (
                    <p className="m-0 mt-4 text-[0.8125rem] text-[var(--rd-text-2)]">
                      {latest.title}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          }
        )}
      </div>
    </div>
  );
}
