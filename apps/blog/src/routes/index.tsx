import { Row } from "@duyet/components/editorial/Row";
import { Split } from "@duyet/components/editorial/Split";
import { distanceToNow } from "@duyet/libs/date";
import { useMemo, useState, type ReactElement } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getPostsByAllYear } from "@/lib/posts";
import { getShortforms } from "@/lib/shortforms";
import type { Shortform } from "@/lib/shortforms";
import { buildListHead } from "@/lib/head";
import { FeaturedPost } from "@/components/home/FeaturedPost";
import { PostList } from "@/components/home/PostList";
import { tw } from "@/lib/tw";
import {
  PROJECT_BACKLINKS,
  referralRel,
  withReferral,
} from "@duyet/urls/referral";

// ---------------------------------------------------------------------------
// Blog intro text
// ---------------------------------------------------------------------------
const BLOG_INTRO =
  "Notes on data engineering, distributed systems, Rust, and — lately — AI agents. I've been writing here since 2015; some posts are reference docs I keep coming back to, others are thinking out loud.";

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
    postsByYear: Record<string, any[]>;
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

  // Stats
  const totalPosts = topLevel.length;
  const totalYears = years.length;
  const sinceYear = years[years.length - 1];

  // Category filter state
  const [activeCategory, setActiveCategory] = useState("All");

  // Filtered posts for the list
  const filteredPosts = useMemo(() => {
    return activeCategory === "All"
      ? topLevel.slice(1) // topLevel[0] is the featured post
      : topLevel.filter((p) => p.category === activeCategory);
  }, [topLevel, activeCategory]);

  const quietLink =
    "text-[var(--rd-text-2)] no-underline hover:text-[var(--rd-accent-ink)]";

  return (
    <div className="pb-[clamp(3rem,6vw,5rem)]">
      <Split
        sticky
        className="pt-[clamp(2.5rem,6vw,4.5rem)]"
        rail={
          <header>
            <h1 className={tw.display}>
              Notes, mostly on{" "}
              <span className="text-[var(--rd-accent)]">data &amp; agents</span>
              .
            </h1>
            <p className={`${tw.rowDesc} mt-4 mb-0 max-w-[60ch] text-pretty`}>
              {BLOG_INTRO}
            </p>
            <div className={`${tw.time} mt-5 flex flex-wrap gap-x-4 gap-y-1`}>
              <span>{totalPosts} posts</span>
              <span>{totalYears} years</span>
              <span>since {sinceYear}</span>
            </div>
            <div className={`${tw.time} mt-2 flex flex-wrap gap-x-4 gap-y-1`}>
              <Link to="/archives/" className={quietLink}>
                archive
              </Link>
              <Link to="/series/" className={quietLink}>
                series
              </Link>
              <Link to="/tags/" className={quietLink}>
                tags
              </Link>
            </div>
          </header>
        }
      >
        {featured ? <FeaturedPost post={featured} /> : null}
        <PostList
          filteredPosts={filteredPosts}
          childrenByParent={childrenByParent}
          activeCategory={activeCategory}
          categories={categories}
          setActiveCategory={setActiveCategory}
          totalPosts={totalPosts}
        />
      </Split>

      {shortforms.length > 0 ? (
        <section aria-label="Quick notes">
          <Split
            className={tw.section}
            rail={
              <>
                <h2 className={tw.secTitle}>Quick notes</h2>
                <Link to="/notes/" className={`${tw.link} mt-1`}>
                  All notes <span aria-hidden="true">→</span>
                </Link>
              </>
            }
          >
            <div className="border-t border-[var(--rd-line)]">
              {shortforms.map((note) => (
                <Link
                  key={note.id}
                  to="/note/$id/"
                  params={{ id: note.id }}
                  className={`${tw.row} grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto]`}
                >
                  <Row
                    layout="stacked"
                    title={note.title || note.excerpt}
                    desc={
                      note.title && note.excerpt !== note.title
                        ? note.excerpt
                        : undefined
                    }
                    meta={distanceToNow(note.date)}
                  />
                </Link>
              ))}
            </div>
          </Split>
        </section>
      ) : null}

      <nav aria-label="Projects">
        <Split
          className={tw.section}
          rail={<h2 className={tw.secTitle}>Also shipping</h2>}
        >
          <div className="flex flex-wrap gap-x-5 gap-y-2 lg:pt-0.5">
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
        </Split>
      </nav>
    </div>
  );
}
