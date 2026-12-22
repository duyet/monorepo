import type { Post } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";
import { Link } from "@tanstack/react-router";
import { postParams } from "@/lib/post-params";

/** Another post, as a small text card. */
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
        "group block bg-[var(--rd-surface)] px-4 py-3 text-inherit no-underline hover:bg-[var(--rd-surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]",
        className
      )}
    >
      <span className="block text-[0.75rem] text-[var(--rd-text-3)]">
        {label}
      </span>
      <span className="block text-[0.9375rem] leading-[1.4] font-medium text-[var(--rd-text)]">
        {post.title}
      </span>
    </Link>
  );
}
