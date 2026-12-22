import { PageHero } from "@duyet/components/editorial/PageHero";
import { PostsByYear } from "@/components/home/PostsByYear";
import { tw } from "@/lib/tw";
import type { Post } from "@duyet/interfaces";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { buildListHead } from "@/lib/head";
import { getPostsByAllYear } from "@/lib/posts";

export const Route = createFileRoute("/featured")({
  head: () =>
    buildListHead({
      title: "Featured Posts",
      description: "Featured blog posts.",
      path: "/featured",
    }),
  loader: async () => {
    const raw = await getPostsByAllYear(true);
    // Children are nested under their parent; keep flat featured views to top-level.
    const postsByYear: Record<number, Post[]> = {};
    for (const [year, posts] of Object.entries(raw)) {
      const filtered = posts.filter((p) => !p.parent);
      if (filtered.length) postsByYear[Number(year)] = filtered;
    }
    return { postsByYear };
  },
  component: Featured,
});

function Featured(): ReactElement {
  const { postsByYear } = Route.useLoaderData() as {
    postsByYear: Record<number, Post[]>;
  };

  const postCount = Object.values(postsByYear).reduce(
    (acc, p) => acc + p.length,
    0
  );

  return (
    <div>
      <PageHero
        eyebrow="Featured"
        title="Worth reading first"
        lead={
          <>
            {postCount} hand-picked posts. Or browse{" "}
            <Link to="/" className={tw.ulink}>
              everything
            </Link>{" "}
            or{" "}
            <Link to="/tags/" className={tw.ulink}>
              by topic
            </Link>
            .
          </>
        }
      />
      <PostsByYear postsByYear={postsByYear} />
    </div>
  );
}
