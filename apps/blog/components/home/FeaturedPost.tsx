import type { Post } from "@duyet/interfaces";
import { dateFormat } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import { postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";

function FeaturedPost({ post }: { post: Post }) {
  const thumbnail = post.thumbnail?.trim();

  return (
    <Link
      data-slot="featured-post"
      to="/$year/$month/$slug/"
      params={postParams(post)}
      className="group block text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rd-ring)]"
    >
      {thumbnail ? (
        <img
          src={thumbnail}
          alt=""
          className="mb-3 block aspect-[2/1] w-full object-cover object-top"
        />
      ) : null}
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 text-[1.125rem] leading-[1.4] font-medium tracking-[-0.01em] text-[var(--rd-text)] text-balance decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
          {post.title}
        </h2>
        <span className={`${tw.time} shrink-0`}>
          {dateFormat(new Date(post.date), "dd MMM")}
        </span>
      </div>
      {post.excerpt ? (
        <p className={`${tw.leadBare} mt-1 mb-0 line-clamp-3`}>
          {post.excerpt}
        </p>
      ) : null}
    </Link>
  );
}

export { FeaturedPost };
