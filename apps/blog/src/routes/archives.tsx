import { PageHero } from "@duyet/components/editorial/PageHero";
import type { Post } from "@duyet/interfaces";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { ArchiveTimeline } from "@/components/home/ArchiveTimeline";
import { PostsByYear } from "@/components/home/PostsByYear";
import { buildListHead } from "@/lib/head";
import { getPostsByAllYear } from "@/lib/posts";

export const Route = createFileRoute("/archives")({
  head: () =>
    buildListHead({
      title: "Archives",
      description: "All blog posts archived by year.",
      path: "/archives",
    }),
  loader: async () => {
    const raw = await getPostsByAllYear();
    // Children are nested under their parent in Recent posts; keep the flat
    // archive to top-level posts only.
    const postsByYear: Record<number, Post[]> = {};
    for (const [year, posts] of Object.entries(raw)) {
      const filtered = posts.filter((p) => !p.parent);
      if (filtered.length) postsByYear[Number(year)] = filtered;
    }
    return { postsByYear };
  },
  component: Archives,
});

function Archives(): ReactElement {
  const { postsByYear } = Route.useLoaderData() as {
    postsByYear: Record<number, Post[]>;
  };

  const years = Object.keys(postsByYear).map(Number);
  const sorted = Object.fromEntries(
    years.map((year) => [
      year,
      [...postsByYear[year]].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    ])
  );

  const totalPosts = years.reduce((sum, y) => sum + postsByYear[y].length, 0);

  return (
    <div>
      <PageHero
        title="Archive"
        lead={`${totalPosts} posts across ${years.length} years.`}
      />
      <ArchiveTimeline posts={years.flatMap((year) => postsByYear[year])} />
      <PostsByYear postsByYear={sorted} />
    </div>
  );
}
