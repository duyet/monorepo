import { tw } from "@duyet/components/editorial/tw";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FolderOpen } from "lucide-react";
import { getAllCategories, getArticlesByCategory } from "../../../lib/content";
import { SITE_OG_IMAGE, siteUrl } from "../../../lib/site";

const CATEGORIES_TITLE = "Categories";
const CATEGORIES_DESCRIPTION =
  "Articles on the duyet.net knowledge base, grouped by category.";

export const Route = createFileRoute("/c/")({
  loader: () => {
    const categories = getAllCategories();
    return {
      categories: categories.map((cat) => ({
        name: cat,
        articles: getArticlesByCategory(cat),
      })),
    };
  },
  head: () => ({
    meta: [
      { title: `${CATEGORIES_TITLE} | Knowledge Base | duyet.net` },
      // The route had no <meta name="description">; OG needs one or the card
      // unfurls bare, so this is added rather than left inherited.
      { name: "description", content: CATEGORIES_DESCRIPTION },
      ...ogMeta({
        url: siteUrl("/c"),
        title: `${CATEGORIES_TITLE} | Knowledge Base`,
        description: CATEGORIES_DESCRIPTION,
        image: SITE_OG_IMAGE,
        imageAlt: `${CATEGORIES_TITLE} | Knowledge Base`,
      }),
    ],
    links: [{ rel: "canonical", href: siteUrl("/c") }],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { categories } = Route.useLoaderData();

  return (
    <main className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-12">
      <div className="mb-8">
        <p className="text-[0.8125rem] text-muted-foreground mb-1">
          <Link to="/" className="hover:text-foreground transition-colors">
            KB
          </Link>{" "}
          / Categories
        </p>
        <h1 className={tw.pageTitle}>Categories</h1>
      </div>

      {categories.length === 0 ? (
        <p className="text-muted-foreground text-sm">No categories yet.</p>
      ) : (
        <ul className="space-y-4">
          {categories.map(({ name, articles }) => (
            <li key={name}>
              <Link
                to="/c/$category"
                params={{ category: name }}
                className="group flex items-center justify-between border border-border rounded-md px-4 py-3 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FolderOpen className="size-4 text-muted-foreground" />
                  <span className="font-medium text-sm capitalize">{name}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {articles.length} article{articles.length !== 1 ? "s" : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
