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
    firstTitles: tree.slice(0, 7).map((node) => node.post.title),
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
    <div className="pb-[clamp(2.5rem,5vw,4rem)]">
      <PageHero
        eyebrow="Series"
        title="One subject, start to finish"
        lead={`${cards.length} series and ${postCount} posts. Pick one and read it in order.`}
      />

      <div
        className={`${tw.wrap} grid gap-x-14 gap-y-7 pt-[clamp(1.5rem,3vw,2rem)] md:grid-cols-2`}
        aria-label="All series"
      >
        {cards.map(
          (
            { series, count, firstYear, lastYear, latest, cover, firstTitles },
            i
          ) => {
            const style: CSSProperties = {
              animationDelay: `${Math.min(i, 12) * 40}ms`,
            };
            const titles = i === 0 ? firstTitles : firstTitles.slice(0, 3);
            const span =
              firstYear === lastYear
                ? `${lastYear}`
                : `${firstYear} to ${lastYear}`;
            return (
              <article
                key={series.slug}
                className={`editorial-enter group relative grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-4${i === 0 ? " md:col-span-2" : ""}`}
                style={style}
              >
                <span className="font-[family-name:var(--font-display)] text-[1.5rem] leading-none text-[var(--rd-text-4)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className={`${tw.rowLead} m-0`}>
                    {count} {count === 1 ? "post" : "posts"} · {span}
                  </p>
                  <h2 className={`${tw.secTitle} mt-1 mb-0`}>
                    <Link
                      to="/series/$slug/"
                      params={{ slug: series.slug }}
                      className="text-inherit no-underline transition-colors after:absolute after:inset-0 group-hover:text-[var(--rd-accent-ink)] focus-visible:outline-2 focus-visible:outline-[var(--rd-ring)]"
                    >
                      {series.name}
                    </Link>
                  </h2>
                  {titles.length > 0 ? (
                    <ol
                      className={`m-0 mt-2 list-none p-0 text-[0.8125rem] leading-[1.7] text-[var(--rd-text-2)]${i === 0 ? " md:columns-2 md:gap-x-28" : ""}`}
                    >
                      {titles.map((title) => (
                        <li key={title} className="truncate">
                          {title}
                        </li>
                      ))}
                      {count > titles.length ? (
                        <li className="text-[var(--rd-text-3)]">
                          + {count - titles.length} more
                        </li>
                      ) : null}
                    </ol>
                  ) : latest ? (
                    <p className="m-0 mt-2 text-[0.8125rem] text-[var(--rd-text-2)]">
                      {latest.title}
                    </p>
                  ) : null}
                </div>
                {cover ? (
                  <img
                    src={cover}
                    alt=""
                    loading="lazy"
                    className="h-[72px] w-[72px] rounded-[var(--rd-r-sm)] object-cover"
                  />
                ) : null}
              </article>
            );
          }
        )}
      </div>
    </div>
  );
}
