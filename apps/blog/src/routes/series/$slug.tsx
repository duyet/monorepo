import { PageHero } from "@duyet/components/editorial/PageHero";
import { Row } from "@duyet/components/editorial/Row";
import type { Series } from "@duyet/interfaces";
import { dateFormat } from "@duyet/libs/date";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { buildListHead } from "@/lib/head";
import { childParams, postParams } from "@/lib/post-params";
import { buildTree } from "@/lib/post-tree";
import { getAllSeries, getSeries } from "@/lib/posts";
import { tw } from "@/lib/tw";

/**
 * Tree connector of a child row: `before` is the rounded elbow, ending at the
 * middle of the title's first line (tw.row's top padding plus half of
 * tw.rowTitle's line height); `after` carries the line on to the next child.
 */
const CHILD_CONNECTOR = [
  "relative before:absolute before:top-0 before:left-1 before:h-[0.953rem] before:w-2 before:rounded-bl-[6px] before:border-b before:border-l before:border-[var(--rd-text-4)] max-sm:before:h-[1.266rem]",
  "after:absolute after:inset-y-0 after:left-1 after:w-px after:bg-[var(--rd-text-4)] last:after:hidden",
].join(" ");

export const Route = createFileRoute("/series/$slug")({
  head: ({ params }) =>
    buildListHead({
      title: `${params.slug} Series`,
      path: `/series/${params.slug}`,
    }),
  loader: async ({ params }) => {
    const [allSeries, series] = await Promise.all([
      getAllSeries(),
      getSeries({ slug: params.slug }),
    ]);
    const found = allSeries.some((s) => s.slug === params.slug);
    if (!found) throw notFound();
    return { series };
  },
  component: SeriesDetailPage,
});

function SeriesDetailPage(): ReactElement {
  const { series } = Route.useLoaderData() as { series: Series | null };

  if (!series) {
    return (
      <PageHero
        eyebrow="Series"
        title="Not found"
        lead="This series doesn't exist (yet)."
      />
    );
  }

  const tree = buildTree(series.posts);
  const childCount = tree.reduce((sum, n) => sum + n.children.length, 0);

  return (
    <div>
      <PageHero
        eyebrow={
          <Link
            to="/series"
            className="text-inherit no-underline hover:text-[var(--rd-text)]"
          >
            Series
          </Link>
        }
        title={series.name}
        meta={
          <>
            <span>
              {tree.length} {tree.length === 1 ? "post" : "posts"}
            </span>
            {childCount > 0 ? (
              <span>
                {childCount} {childCount === 1 ? "part" : "parts"}
              </span>
            ) : null}
          </>
        }
      />

      <section className={`${tw.wrap} pt-6`} aria-label="Series posts">
        {tree.map((node) => (
          <div key={node.post.slug}>
            <Link
              to="/$year/$month/$slug"
              params={postParams(node.post)}
              className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
            >
              <Row
                title={node.post.title}
                meta={dateFormat(node.post.date, "dd MMM yyyy")}
              />
            </Link>
            {node.children.map((child) => (
              <Link
                key={child.slug}
                to="/$year/$month/$slug/$child"
                params={childParams(child)}
                className={`${tw.row} grid-cols-[minmax(0,1fr)_auto] pl-4 ${CHILD_CONNECTOR}`}
              >
                <Row
                  title={child.title}
                  meta={dateFormat(child.date, "dd MMM yyyy")}
                />
              </Link>
            ))}
          </div>
        ))}

        {tree.length === 0 && (
          <p className={tw.lead}>No posts in this series yet.</p>
        )}
      </section>
    </div>
  );
}
