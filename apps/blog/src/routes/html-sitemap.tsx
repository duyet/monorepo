import { PageHero } from "@duyet/components/editorial/PageHero";
import type { Post } from "@duyet/interfaces";
import { getSlug } from "@duyet/libs/getSlug";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { buildListHead } from "@/lib/head";
import { getAllCategories, getAllPosts } from "@/lib/posts";
import { tw } from "@/lib/tw";

export const Route = createFileRoute("/html-sitemap")({
  head: () => buildListHead({ title: "HTML Sitemap", path: "/html-sitemap" }),
  loader: async () => {
    const [posts, categoriesMap] = await Promise.all([
      getAllPosts(),
      getAllCategories(),
    ]);
    return { posts, categories: Object.keys(categoriesMap) };
  },
  component: HtmlSitemapPage,
});

const linkClass =
  "text-[color:var(--rd-text)] underline decoration-[color:var(--rd-border-2)] decoration-1 underline-offset-4 transition-colors hover:decoration-[color:var(--rd-accent)]";

function HtmlSitemapPage(): ReactElement {
  const { posts, categories } = Route.useLoaderData() as {
    posts: Post[];
    categories: string[];
  };
  const HOME_URL = import.meta.env.VITE_DUYET_HOME_URL || "https://duyet.net";

  return (
    <div>
      <PageHero eyebrow="Index" title="HTML sitemap" />

      <div className={`${tw.wrap} grid gap-12 pt-8 pb-20`}>
        <section aria-label="Blog posts">
          <h2 className="sec-title mb-4 text-[0.9375rem] font-medium text-[color:var(--rd-text)]">
            Posts{" "}
            <span className="text-[color:var(--rd-text-3)] text-base tabular-nums">
              {posts.length}
            </span>
          </h2>
          <ul className="space-y-2 text-[15px] leading-relaxed">
            {posts.map((post) => (
              <li
                key={post.slug}
                className="flex flex-wrap items-baseline gap-3"
              >
                <a href={post.slug} className={linkClass}>
                  {post.title}
                </a>
                <span className="text-xs tabular-nums text-[color:var(--rd-text-3)]">
                  {new Date(post.date).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Sections">
          <h2 className="sec-title mb-4 text-[0.9375rem] font-medium text-[color:var(--rd-text)]">
            Categories{" "}
            <span className="text-[color:var(--rd-text-3)] text-base tabular-nums">
              {categories.length}
            </span>
          </h2>
          <ul className="space-y-2 text-[15px] leading-relaxed">
            {categories.map((category) => (
              <li key={category}>
                <a
                  href={`/category/${getSlug(category)}/`}
                  className={linkClass}
                >
                  {category}
                </a>
              </li>
            ))}
          </ul>

          <h2 className="sec-title mb-4 mt-10 text-[0.9375rem] font-medium text-[color:var(--rd-text)]">
            Pages
          </h2>
          <ul className="space-y-2 text-[15px] leading-relaxed">
            <li>
              <a href="/" className={linkClass}>
                Home
              </a>
            </li>
            <li>
              <a
                href={`${HOME_URL}/about`}
                className={linkClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                About
              </a>
            </li>
            <li>
              <a href="/archives/" className={linkClass}>
                Archives
              </a>
            </li>
            <li>
              <a href="/featured/" className={linkClass}>
                Featured
              </a>
            </li>
            <li>
              <a href="/categories/" className={linkClass}>
                Categories
              </a>
            </li>
            <li>
              <a href="/tags/" className={linkClass}>
                Tags
              </a>
            </li>
            <li>
              <a href="/series/" className={linkClass}>
                Series
              </a>
            </li>
          </ul>

          <p className="mt-10 text-xs text-[color:var(--rd-text-2)]">
            XML sitemap:{" "}
            <a href="/sitemap.xml" className={linkClass}>
              /sitemap.xml
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
