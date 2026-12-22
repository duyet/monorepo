import { PageHero } from "@duyet/components/editorial/PageHero";
import type { TagCount } from "@duyet/interfaces";
import { getSlug } from "@duyet/libs/getSlug";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { buildListHead } from "@/lib/head";
import { getAllTags } from "@/lib/posts";
import { tw } from "@/lib/tw";

export const Route = createFileRoute("/tags")({
  head: () =>
    buildListHead({
      title: "Topics",
      description: "Browse posts by topics and tags.",
      path: "/tags",
    }),
  loader: async () => {
    const tags = await getAllTags();
    return { tags };
  },
  component: Tags,
});

function Tags(): ReactElement {
  const { tags } = Route.useLoaderData() as { tags: TagCount };
  const entries = Object.entries(tags).sort(([, a], [, b]) => b - a);
  const totalPosts = entries.reduce((sum, [, c]) => sum + c, 0);

  return (
    <div>
      <PageHero
        eyebrow="Index"
        title="Topics"
        lead={
          <>
            {entries.length} tags across {totalPosts} posts.
          </>
        }
      />

      {entries.length === 0 ? (
        <p className={`${tw.wrap} ${tw.time} pt-8`}>No tags yet.</p>
      ) : (
        <div
          className={`${tw.wrap} flex flex-wrap gap-x-4 gap-y-1 pt-6 max-sm:gap-y-3`}
          aria-label="All tags"
        >
          {entries.map(([tag, count]) => (
            <Link
              key={tag}
              to="/tag/$tag/"
              params={{ tag: getSlug(tag) }}
              className="group inline-flex items-baseline gap-1.5 text-[0.9375rem] text-[var(--rd-text)] no-underline focus-visible:outline-2 focus-visible:outline-[var(--rd-ring)]"
            >
              <span className="decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
                {tag}
              </span>
              <span className={tw.time}>{count}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
