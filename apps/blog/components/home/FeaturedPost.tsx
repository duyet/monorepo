import type { Post } from "@duyet/interfaces";
import { dateFormat } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import { postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";
import { CommentCount } from "./CommentCount";
import { PostCover } from "./PostCover";

function FeaturedPost({ post, comments }: { post: Post; comments?: number }) {
  return (
    <Link
      data-slot="featured-post"
      to="/$year/$month/$slug/"
      params={postParams(post)}
      className="group block text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rd-ring)]"
    >
      <PostCover post={post} size="lead" className="mb-3 aspect-[2/1] w-full" />
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 text-[1.125rem] leading-[1.4] font-medium tracking-[-0.01em] text-[var(--rd-text)] text-balance decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
          {post.title}
        </h2>
        <span className={`${tw.time} inline-flex shrink-0 items-center gap-3`}>
          <CommentCount count={comments} />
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
