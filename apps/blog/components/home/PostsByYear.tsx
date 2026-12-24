import { Row } from "@duyet/components/editorial/Row";
import { Split } from "@duyet/components/editorial/Split";
import type { Post } from "@duyet/interfaces";
import { dateFormat } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import { postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";

/** Day and month, plus the year when the post is not from the current year. */
export function postListDate(date: Date, now = new Date()): string {
  const sameYear = date.getFullYear() === now.getFullYear();
  return dateFormat(date, sameYear ? "dd MMM" : "dd MMM yyyy");
}

/** Posts as rows, one block per year with the year above it. Newest first. */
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
    <>
      {years.map(([year, posts]) => (
        <section key={year} aria-label={`Posts from ${year}`}>
          <Split
            className="mt-8 gap-1"
            rail={
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={tw.secTitle}>{year}</h2>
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
                className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
              >
                <Row
                  title={post.title}
                  desc={post.category}
                  meta={postListDate(new Date(post.date))}
                />
              </Link>
            ))}
          </Split>
        </section>
      ))}
    </>
  );
}
