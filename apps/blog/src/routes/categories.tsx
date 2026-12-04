import type { CategoryCount } from "@duyet/interfaces";
import { getSlug } from "@duyet/libs/getSlug";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { PALETTE } from "@/lib/colors";
import { buildListHead } from "@/lib/head";
import { getAllCategories } from "@/lib/posts";
import { getCategoryMetadata } from "@/lib/category-metadata";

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
  const max = sorted[0]?.[1] ?? 1;
  const top = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <header className="pt-24 md:pt-28 pb-10 mx-auto">
        <span className="inline-block text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-muted-foreground mb-3.5">
          Categories
        </span>
        <h1 className="text-[clamp(2.25rem,4.5vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.018em] text-foreground m-0">
          Browse by topic
        </h1>
        <p className="mt-4 text-base leading-[1.6] text-muted-foreground max-w-xl">
          {sorted.length} categories and {total} posts. The biggest come first.
        </p>
      </header>

      <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        {top.map(([name, count], i) => {
          const meta = getCategoryMetadata(name, count, i);
          const style: CSSProperties = { animationDelay: `${i * 40}ms` };
          return (
            <Link
              key={name}
              to="/category/$category/"
              params={{ category: getSlug(name) }}
              className="editorial-enter group flex flex-col justify-between rounded-[var(--rd-r-lg)] border border-[var(--rd-border)] bg-[var(--rd-surface)] p-6 text-inherit no-underline transition-shadow hover:shadow-[var(--rd-shadow)] focus-visible:shadow-[var(--rd-shadow)] focus-visible:outline-none"
              style={style}
            >
              <div>
                <span
                  aria-hidden="true"
                  className="block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
                />
                <h2 className="mt-4 mb-0 text-xl font-semibold leading-tight tracking-[-0.015em] text-foreground">
                  {name}
                </h2>
                {meta.description && (
                  <p className="mt-2 mb-0 line-clamp-2 text-sm leading-[1.55] text-muted-foreground">
                    {meta.description}
                  </p>
                )}
              </div>
              <p className="mt-8 mb-0 font-mono text-xs tabular-nums text-muted-foreground">
                <span className="text-3xl font-semibold text-foreground">
                  {count}
                </span>{" "}
                {count === 1 ? "post" : "posts"}
              </p>
            </Link>
          );
        })}
      </div>

      <div
        className="mb-16 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3"
        aria-label="More categories"
      >
        {rest.map(([name, count], i) => {
          const color = PALETTE[(i + top.length) % PALETTE.length];
          return (
            <Link
              key={name}
              to="/category/$category/"
              params={{ category: getSlug(name) }}
              className="group block bg-background px-5 py-4 text-inherit no-underline transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-[15px] font-medium text-foreground">
                  {name}
                </span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {count}
                </span>
              </div>
              <div
                className="mt-3 h-1 overflow-hidden rounded-full bg-[var(--rd-surface-2)]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(4, (count / max) * 100)}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
