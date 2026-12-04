import { PageHero } from "@duyet/components/editorial/PageHero";
import type { CategoryCount } from "@duyet/interfaces";
import { getSlug } from "@duyet/libs/getSlug";
import { createFileRoute, Link } from "@tanstack/react-router";
import { buildListHead } from "@/lib/head";
import { getAllCategories } from "@/lib/posts";
import { tw } from "@/lib/tw";

export const Route = createFileRoute("/categories")({
  head: () =>
    buildListHead({
      title: "Categories",
      description: "Browse posts by category.",
      path: "/categories",
    }),
  loader: async () => {
    const categories = await getAllCategories();
    return { categories };
  },
  component: Categories,
});

function Categories() {
  const { categories } = Route.useLoaderData() as {
    categories: CategoryCount;
  };

  const sorted = Object.entries(categories).sort(([, a], [, b]) => b - a);
  const total = sorted.reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className="pb-[clamp(2.5rem,5vw,4rem)]">
      <PageHero
        title="Categories"
        lead={`${sorted.length} categories and ${total} posts. The biggest come first.`}
      />

      <ul
        className={`${tw.wrap} grid list-none gap-x-14 pt-[clamp(1.5rem,3vw,2rem)] sm:grid-cols-2 lg:grid-cols-3`}
      >
        {sorted.map(([name, count]) => (
          <li key={name}>
            <Link
              to="/category/$category/"
              params={{ category: getSlug(name) }}
              className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
            >
              <span className={tw.rowTitle}>{name}</span>
              <span className={tw.rowMeta}>{count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
