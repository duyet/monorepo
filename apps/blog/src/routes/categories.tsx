import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artForTopic } from "@duyet/components/art/arts";
import { Blocks, BlockText, block } from "@duyet/components/editorial/Block";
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
    <div>
      <PageHero
        title="Categories"
        lead={`${total} posts in ${sorted.length} categories.`}
      />

      <div className={`${tw.wrap} pt-10`}>
        <Blocks>
          {sorted.map(([name, count], i) => (
            <Link
              key={name}
              {...block({ span: i < 3 ? 6 : 3, className: "gap-0 p-0 sm:p-0" })}
              to="/category/$category/"
              params={{ category: getSlug(name) }}
            >
              <ArtCanvas
                art={artForTopic(name)}
                play="hover"
                className="h-32"
              />
              <span
                className={`flex items-baseline justify-between gap-4 ${tw.cardPad}`}
              >
                <BlockText size={i < 3 ? "lg" : "md"} title={name} />
                <span className="font-mono text-[0.8125rem] text-[var(--rd-text-3)]">
                  {count}
                </span>
              </span>
            </Link>
          ))}
        </Blocks>
      </div>
    </div>
  );
}
