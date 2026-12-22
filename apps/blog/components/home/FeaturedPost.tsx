import type { Post } from "@duyet/interfaces";
import { categoryGlyph, PixelTile } from "@duyet/components/editorial/PixelGlyph";
import { dateFormat } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import { postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";

function formatPostDate(date: Date | string): string {
  const d = date instanceof Date ? date : new Date(date);
  return dateFormat(d, "MMM d, yyyy");
}

function FeaturedPost({ post }: { post: Post }) {
  const thumbnail = post.thumbnail?.trim();

  return (
    <Link
      data-slot="featured-post"
      to="/$year/$month/$slug/"
      params={postParams(post)}
      className="group grid items-start gap-6 border-y border-[var(--rd-line)] py-6 text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)] sm:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${tw.label} text-[var(--rd-text)]`}>Featured</span>
          <span className={tw.label}>{post.category}</span>
        </div>
        <h2 className="mt-4 mb-0 text-[1.625rem] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--rd-text)] text-balance transition-colors group-hover:text-[var(--rd-accent-ink)]">
          {post.title}
        </h2>
        {post.excerpt ? (
          <p className={`${tw.rowDesc} mt-2.5 mb-0 line-clamp-3 max-w-[52ch]`}>
            {post.excerpt}
          </p>
        ) : null}
        <p className={`${tw.time} mt-5 mb-0`}>
          {formatPostDate(post.date)} ·{" "}
          {Math.max(1, Math.round(post.readingTime ?? 1))} min
        </p>
      </div>
      {thumbnail ? (
        <img
          src={thumbnail}
          alt=""
          className="aspect-[3/2] w-full border border-[var(--rd-border)] object-cover object-top max-sm:order-first"
        />
      ) : (
        <PixelTile
          name={categoryGlyph(post.category)}
          className="max-sm:order-first sm:h-32 sm:w-32 sm:justify-self-end"
        />
      )}
    </Link>
  );
}

export { FeaturedPost, formatPostDate };
