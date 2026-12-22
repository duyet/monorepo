import { PageHero } from "@duyet/components/editorial/PageHero";
import type { CategoryCount, Post, TagCount } from "@duyet/interfaces";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { SearchClient } from "@/components/blog/search-client";
import { buildListHead } from "@/lib/head";
import { getTopLevelPosts } from "@/lib/posts";
import { tw } from "@/lib/tw";

type SearchParams = {
  q?: string;
  category?: string;
  tags?: string;
  from?: string;
  to?: string;
};

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    q: typeof search.q === "string" ? search.q : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
    tags: typeof search.tags === "string" ? search.tags : undefined,
    from: typeof search.from === "string" ? search.from : undefined,
    to: typeof search.to === "string" ? search.to : undefined,
  }),
  head: () =>
    buildListHead({
      title: "Search",
      description:
        "Search blog posts by title, category, tags, and date range.",
      path: "/search",
    }),
  loader: async () => {
    const allPosts = await getTopLevelPosts();
    const categories: CategoryCount = allPosts.reduce((acc, post) => {
      if (post.category) acc[post.category] = (acc[post.category] ?? 0) + 1;
      return acc;
    }, {} as CategoryCount);
    const tags: TagCount = allPosts.reduce((acc, post) => {
      for (const tag of post.tags ?? []) {
        acc[tag] = (acc[tag] ?? 0) + 1;
      }
      return acc;
    }, {} as TagCount);
    return { allPosts, categories, tags };
  },
  component: SearchPage,
});

function SearchPage(): ReactElement {
  const { allPosts, categories, tags } = Route.useLoaderData() as {
    allPosts: Post[];
    categories: CategoryCount;
    tags: TagCount;
  };

  return (
    <div>
      <PageHero
        title="Search"
        lead={
          <>
            {allPosts.length} posts. Search by title, category, tags, or date.
          </>
        }
      />

      <div className={`${tw.wrap} pt-8 pb-20`}>
        <SearchClient posts={allPosts} categories={categories} tags={tags} />
      </div>
    </div>
  );
}
