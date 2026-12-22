import type { Post } from "@duyet/interfaces";
import { PixelGlyph, categoryGlyph } from "@duyet/components/editorial/PixelGlyph";
import { Row } from "@duyet/components/editorial/Row";
import { Split } from "@duyet/components/editorial/Split";
import { dateFormat } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import { postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";

/** Posts as rows, one block per year with the year in the rail. Newest first. */
export function PostsByYear({
  postsByYear,
  empty,
}: {
  postsByYear: Record<number, Post[]>;
  /** Shown when there is nothing to list. */
  empty?: string;
}) {
  const years = Object.entries(postsByYear)
    .filter(([, posts]) => posts.length > 0)
    .sort(([a], [b]) => Number(b) - Number(a));

  if (years.length === 0) {
    return empty ? (
      <p className={`${tw.wrap} ${tw.rowDesc} mt-10`}>{empty}</p>
    ) : null;
  }

  return (
    <div className="pb-[clamp(3rem,6vw,5rem)]">
      {years.map(([year, posts]) => (
        <section key={year} aria-label={`Posts from ${year}`}>
          <Split
            className="mt-10 gap-y-2"
            sticky
            rail={
              <div className="flex items-baseline gap-3 lg:pt-3">
                <h2 className={`${tw.display} text-[1.25rem]`}>{year}</h2>
                <span className={tw.time}>
                  {posts.length} {posts.length === 1 ? "post" : "posts"}
                </span>
              </div>
            }
          >
            {posts.map((post) => (
              <Link
                key={post.slug}
                to="/$year/$month/$slug/"
                params={postParams(post)}
                className={`${tw.row} grid-cols-[1.5rem_3.5rem_minmax(0,1fr)] sm:grid-cols-[1.5rem_3.5rem_minmax(0,1fr)_auto]`}
              >
                <PixelGlyph
                  name={categoryGlyph(post.category)}
                  className="text-[var(--rd-text-3)] transition-colors group-hover:text-[var(--rd-accent)]"
                />
                <Row
                  lead={dateFormat(new Date(post.date), "MMM d")}
                  title={post.title}
                  meta={post.category}
                />
              </Link>
            ))}
          </Split>
        </section>
      ))}
    </div>
  );
}
