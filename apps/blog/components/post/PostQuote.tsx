import type { Post } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";
import { Link } from "@tanstack/react-router";
import { postParams } from "@/lib/post-params";
import { PostCover } from "./PostCover";

/** Another post, embedded as a small card. */
export function PostQuote({
  post,
  label,
  className,
}: {
  post: Post;
  /** How the two posts relate: "Follows up on", "Follow-up". */
  label: string;
  className?: string;
}) {
  return (
    <Link
      data-slot="post-quote"
      to="/$year/$month/$slug/"
      params={postParams(post)}
      className={cn(
        "group flex min-w-0 items-stretch gap-4 bg-[var(--rd-surface)] p-3 text-inherit no-underline hover:bg-[var(--rd-surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]",
        className
      )}
    >
      <PostCover post={post} className="h-16 w-20 shrink-0" />
      <span className="min-w-0 self-center">
        <span className="block text-[0.75rem] text-[var(--rd-text-3)]">
          {label}
        </span>
        <span className="line-clamp-2 text-[0.9375rem] leading-[1.4] font-medium text-[var(--rd-text)]">
          {post.title}
        </span>
      </span>
    </Link>
  );
}
