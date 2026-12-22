import { PageHero } from "@duyet/components/editorial/PageHero";
import { PostsByYear } from "@/components/home/PostsByYear";
import type { Post, TagCount } from "@duyet/interfaces";
import { getSlug } from "@duyet/libs/getSlug";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { buildListHead } from "@/lib/head";
import { getAllTags, getPostsByTag } from "@/lib/posts";
import { slugToDisplay } from "@/lib/slug-display";

function findTagBySlug(tags: TagCount, slug: string): string | undefined {
  return (
    Object.keys(tags).find((t) => getSlug(t) === slug) ||
    Object.keys(tags).find((t) => getSlug(t).endsWith(`-${slug}`))
  );
}

export const Route = createFileRoute("/tag/$tag")({
  head: ({ params }) => {
    const display = slugToDisplay(params.tag);
    return buildListHead({
      title: display,
      description: `Blog posts tagged with ${display}.`,
      path: `/tag/${params.tag}`,
    });
  },
  loader: async ({ params }) => {
    const [all, tags] = await Promise.all([
      getPostsByTag(params.tag),
      getAllTags(),
    ]);
    if (!findTagBySlug(tags, params.tag)) throw notFound();
    // Children are nested under their parent; keep flat tag views to top-level.
    return { posts: all.filter((p) => !p.parent), tags };
  },
  component: PostsByTag,
});

function PostsByTag(): ReactElement {
  const { tag } = Route.useParams();
  const { posts } = Route.useLoaderData() as {
    posts: Post[];
    tags: TagCount;
  };

  const displayName = slugToDisplay(tag);

  const postsByYear = posts.reduce((acc: Record<number, Post[]>, post) => {
    const year = new Date(post.date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(post);
    return acc;
  }, {});

  return (
    <div>
      <PageHero
        eyebrow={
          <Link to="/tags/" className="text-inherit no-underline hover:text-[var(--rd-text)]">
            Tag
          </Link>
        }
        title={displayName}
        meta={
          <>
            <span>
              {posts.length} {posts.length === 1 ? "post" : "posts"}
            </span>
            <span>
              {Object.keys(postsByYear).length}{" "}
              {Object.keys(postsByYear).length === 1 ? "year" : "years"}
            </span>
          </>
        }
      />
      <PostsByYear
        postsByYear={postsByYear}
        empty="No posts found with this tag yet."
      />
    </div>
  );
}
