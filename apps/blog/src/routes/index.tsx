import { WordArt } from "@duyet/components/art/ArtCanvas";
import { Glyph } from "@duyet/components/art/Glyph";
import { Blocks, BlockText, block } from "@duyet/components/editorial/Block";
import type { Post } from "@duyet/interfaces";
import {
  PROJECT_BACKLINKS,
  referralRel,
  withReferral,
} from "@duyet/urls/referral";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type ReactElement, useMemo, useState } from "react";
import { FeaturedPost } from "@/components/home/FeaturedPost";
import { NoteBlock } from "@/components/home/NoteBlock";
import { PostList } from "@/components/home/PostList";
import { buildListHead } from "@/lib/head";
import { getPostsByAllYear } from "@/lib/posts";
import type { Shortform } from "@/lib/shortforms";
import { getShortforms } from "@/lib/shortforms";
import { tw } from "@/lib/tw";

// ---------------------------------------------------------------------------
// Blog intro text
// ---------------------------------------------------------------------------
const BLOG_INTRO =
  "Notes on data engineering, distributed systems, Rust, and — lately — AI agents. I've been writing here since 2015; some posts are reference docs I keep coming back to, others are thinking out loud.";

const BLOG_LINKS = [
  { to: "/notes/", label: "Notes" },
  { to: "/series/", label: "Series" },
  { to: "/tags/", label: "Tags" },
  { to: "/categories/", label: "Categories" },
  { to: "/archives/", label: "Archives" },
  { to: "/search/", label: "Search" },
] as const;

// ---------------------------------------------------------------------------
// Route & loader
// ---------------------------------------------------------------------------
export const Route = createFileRoute("/")({
  // Restates the whole card — canonical, og:url, og:title, og:description — so
  // the homepage unfurls as itself rather than leaning on whatever the root
  // happens to say. `meta` dedups with the deepest match winning; `links` does
  // not, which is why the root deliberately ships no canonical.
  head: () =>
    buildListHead({
      title: "Tôi là Duyệt",
      description: BLOG_INTRO,
      path: "/",
      titleSuffix: " | blog.duyet.net",
    }),
  loader: async () => {
    const [postsByYear, shortforms] = await Promise.all([
      getPostsByAllYear(),
      Promise.resolve(getShortforms(4)),
    ]);
    return { postsByYear, shortforms };
  },
  component: HomePage,
});

// ---------------------------------------------------------------------------
// Home page
// ---------------------------------------------------------------------------
function HomePage(): ReactElement {
  const { postsByYear, shortforms } = Route.useLoaderData() as {
    postsByYear: Record<string, Post[]>;
    shortforms: Shortform[];
  };

  const years = useMemo(
    () =>
      Object.keys(postsByYear)
        .map((y) => Number.parseInt(y, 10))
        .sort((a, b) => b - a),
    [postsByYear]
  );

  const allPosts = useMemo(
    () =>
      years.flatMap((y) =>
        [...postsByYear[y]].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
      ),
    [years, postsByYear]
  );

  // Chaptered posts: top-level drives the flat listing; children nest under
  // their parent in the Recent posts tree and are excluded from flat views.
  const { topLevel, childrenByParent } = useMemo(() => {
    const children = allPosts.filter((p) => p.parent);
    const map: Record<string, typeof allPosts> = {};
    for (const child of children) {
      const parentSlug = child.parent as string;
      if (!map[parentSlug]) map[parentSlug] = [];
      map[parentSlug].push(child);
    }
    // Order each parent's children by the parent's `parts:` array.
    const parentParts: Record<string, string[] | undefined> = {};
    for (const p of allPosts) {
      if (p.parts?.length) parentParts[p.slug] = p.parts;
    }
    for (const [parentSlug, list] of Object.entries(map)) {
      const order = parentParts[parentSlug];
      if (order && order.length > 0) {
        list.sort((a, b) => {
          const ta = a.slug.split("/").pop() ?? "";
          const tb = b.slug.split("/").pop() ?? "";
          const ra = order.indexOf(ta);
          const rb = order.indexOf(tb);
          if (ra === -1 && rb === -1) {
            return new Date(a.date).getTime() - new Date(b.date).getTime();
          }
          const indexA = ra === -1 ? Number.MAX_SAFE_INTEGER : ra;
          const indexB = rb === -1 ? Number.MAX_SAFE_INTEGER : rb;
          return indexA - indexB;
        });
      } else {
        list.sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
      }
    }
    return {
      topLevel: allPosts.filter((p) => !p.parent),
      childrenByParent: map,
    };
  }, [allPosts]);

  const quoted = useMemo(() => {
    const slugs = new Set(allPosts.map((p) => p.quote));
    return Object.fromEntries(
      allPosts.filter((p) => slugs.has(p.slug)).map((p) => [p.slug, p])
    );
  }, [allPosts]);

  const topicCount = useMemo(
    () => new Set(allPosts.flatMap((p) => p.tags)).size,
    [allPosts]
  );
  const seriesCount = useMemo(
    () => new Set(allPosts.map((p) => p.series).filter(Boolean)).size,
    [allPosts]
  );

  const featured = topLevel[0];

  // Derive categories + counts dynamically from the loaded posts
  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of topLevel) {
      const c = p.category;
      counts[c] = (counts[c] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [topLevel]);

  const totalPosts = topLevel.length;

  // Category filter state
  const [activeCategory, setActiveCategory] = useState("All");

  // Filtered posts for the list
  const filteredPosts = useMemo(() => {
    return activeCategory === "All"
      ? topLevel.slice(1) // topLevel[0] is the featured post
      : topLevel.filter((p) => p.category === activeCategory);
  }, [topLevel, activeCategory]);

  return (
    <>
      <header className={`${tw.wrap} pt-10 sm:pt-16`}>
        <h1 className="m-0">
          <WordArt word="blog" />
          <span className="mt-4 block text-[1.75rem] leading-[1.15] font-medium tracking-[-0.03em] text-balance text-[var(--rd-text)] sm:text-[2rem]">
            Notes, mostly on data &amp; agents
          </span>
        </h1>
        <nav aria-label="Blog" className="mt-5 flex flex-wrap gap-2">
          {BLOG_LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className={tw.btnGhost}>
              {label}
            </Link>
          ))}
          <a href="/rss.xml" className={tw.btnGhost}>
            RSS
          </a>
        </nav>
      </header>

      <div className={`${tw.wrap} pt-10`}>
        <Blocks aria-label="Start here">
          {featured ? <FeaturedPost post={featured} /> : null}
          <Link {...block({ tone: "straw", span: 2 })} to="/tags/">
            <Glyph name="spiral" n={topicCount} className="size-20" />
            <BlockText size="lg" title={topicCount} note="topics" />
          </Link>
          <Link {...block({ tone: "pine", span: 2 })} to="/series/">
            <Glyph name="rings" n={seriesCount} seed={4} className="size-20" />
            <BlockText size="lg" title={seriesCount} note="series" />
          </Link>
        </Blocks>
        <PostList
          filteredPosts={filteredPosts}
          childrenByParent={childrenByParent}
          quoted={quoted}
          activeCategory={activeCategory}
          categories={categories}
          setActiveCategory={setActiveCategory}
          totalPosts={totalPosts}
        />
      </div>

      {shortforms.length > 0 ? (
        <section aria-label="Notes" className={`${tw.wrap} mt-16`}>
          <div className={tw.secHead}>
            <h2 className={tw.secTitle}>Notes</h2>
            <Link to="/notes/" className={tw.link}>
              All notes <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Blocks>
            {shortforms.map((note, i) => (
              <NoteBlock
                key={note.id}
                note={note}
                index={i}
                span={i % 3 === 0 ? 4 : 2}
              />
            ))}
          </Blocks>
        </section>
      ) : null}

      <nav aria-label="Projects" className={`${tw.wrap} ${tw.section}`}>
        <h2 className={`${tw.secTitle} mb-2`}>Also shipping</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1 max-sm:gap-y-3">
          {PROJECT_BACKLINKS.map((project) => {
            const href = withReferral(project.href, {
              source: "blog.duyet.net",
              campaign: "blog-home",
              content: project.label,
            });
            return (
              <a
                key={project.href}
                href={href}
                rel={referralRel(href)}
                className={tw.link}
              >
                {project.label}
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
