import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artForTopic } from "@duyet/components/art/arts";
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
}

function toCard(series: Series): SeriesCard {
  const byDate = [...series.posts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latest = byDate[0];
  const oldest = byDate[byDate.length - 1];
  return {
    series,
    count: buildTree(series.posts).length,
    firstYear: oldest ? new Date(oldest.date).getFullYear() : 0,
    lastYear: latest ? new Date(latest.date).getFullYear() : 0,
    latest,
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

  return (
    <div>
      <PageHero title="Series" lead="Posts to read in order." />

      <div className={`${tw.wrap} grid gap-3 pt-10`} aria-label="All series">
        {cards.map(({ series, count, firstYear, lastYear }, i) => {
          const style: CSSProperties = {
            animationDelay: `${Math.min(i, 12) * 40}ms`,
          };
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
              <ArtCanvas
                art={artForTopic(series.name)}
                play="hover"
                className="h-32"
              />
              <div className={`min-w-0 self-center ${tw.cardPad}`}>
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
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
