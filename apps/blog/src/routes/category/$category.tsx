import { PageHero } from "@duyet/components/editorial/PageHero";
import { PostsByYear } from "@/components/home/PostsByYear";
import type { CategoryCount, Post } from "@duyet/interfaces";
import { getSlug } from "@duyet/libs/getSlug";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { getCategoryMetadata } from "@/lib/category-metadata";
import { buildListHead } from "@/lib/head";
import { getAllCategories, getPostsByCategory } from "@/lib/posts";

export const Route = createFileRoute("/category/$category")({
  head: ({ params }) => {
    const { category } = params;
    return buildListHead({
      title: category,
      description: `Blog posts in the ${category} category.`,
      path: `/category/${category}`,
    });
  },
  loader: async ({ params }) => {
    const [all, categories] = await Promise.all([
      getPostsByCategory(params.category),
      getAllCategories(),
    ]);
    const found = Object.keys(categories).some(
      (cat) => getSlug(cat) === params.category
    );
    if (!found) throw notFound();
    // Children are nested under their parent; keep flat category views to top-level.
    return { posts: all.filter((p) => !p.parent), categories };
  },
  component: PostsByCategory,
});

function PostsByCategory(): ReactElement {
  const { category } = Route.useParams();
  const { posts, categories } = Route.useLoaderData() as {
    posts: Post[];
    categories: CategoryCount;
  };

  const categoryName =
    Object.keys(categories).find((cat) => getSlug(cat) === category) ||
    category;

  const categoryIndex = Object.keys(categories)
    .sort((a, b) => categories[b] - categories[a])
    .indexOf(categoryName);

  const postsByYear = posts.reduce((acc: Record<number, Post[]>, post) => {
    const year = new Date(post.date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(post);
    return acc;
  }, {});

  const metadata = getCategoryMetadata(
    categoryName,
    posts.length,
    categoryIndex
  );

  return (
    <div>
      <PageHero
        eyebrow={
          <Link to="/categories/" className="text-inherit no-underline hover:text-[var(--rd-text)]">
            Category
          </Link>
        }
        title={categoryName}
        lead={metadata.description}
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
        empty="No posts found in this category yet."
      />
    </div>
  );
}
