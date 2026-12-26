import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { type ArtSpec, hashOf } from "@duyet/components/art/arts";
import type { Post } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";
import { Link } from "@tanstack/react-router";
import { PostCover } from "@/components/home/PostCover";
import { postParams } from "@/lib/post-params";
import { timeBetween } from "@/lib/time-between";
import { tw } from "@/lib/tw";

/** Two block quote marks, joined along the bottom edge. */
const MARKS =
  "polygon(0 100%, 0 46%, 18% 0, 40% 0, 28% 44%, 44% 44%, 44% 100%, 56% 100%, 56% 46%, 74% 0, 96% 0, 84% 44%, 100% 44%, 100% 100%)";

const CARD = `${tw.card} group block text-inherit no-underline transition-colors hover:bg-[var(--rd-surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]`;
const TITLE =
  "font-medium text-[var(--rd-text)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline";

/** Soft color only: a mark is too small for the finer patterns. */
const PALETTES = ["Ember", "Tide", "Dusk", "Lagoon"] as const;

function markArt(slug: string): ArtSpec {
  const seed = hashOf(slug);
  return {
    pattern: "grain",
    variant: "bloom",
    palette: PALETTES[seed % PALETTES.length],
    seed: seed % 100_000,
  };
}

/** Quote marks cut out of art, always the same for one post. */
function QuoteMark({ slug, small }: { slug: string; small: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block shrink-0",
        small ? "mt-0.5 h-5 w-[1.625rem]" : "-mt-12 h-[4.5rem] w-24"
      )}
      style={{ clipPath: MARKS }}
    >
      <ArtCanvas
        art={markArt(slug)}
        play={small ? "never" : "always"}
        zoom={small ? 3 : 1}
        className="size-full"
      />
    </span>
  );
}

/** The earlier post that `by` follows up on, quoted in its own words. */
export function PostQuote({
  post,
  by,
  small = false,
  className,
}: {
  post: Post;
  by: Post;
  /** For lists: a short quote without the cover. */
  small?: boolean;
  className?: string;
}) {
  const source = (
    <>
      <cite className={cn(TITLE, "not-italic")}>{post.title}</cite>
      <span className={cn(tw.time, "whitespace-nowrap")}>
        {timeBetween(post.date, by.date)}
      </span>
    </>
  );
  return (
    <Link
      data-slot="post-quote"
      to="/$year/$month/$slug/"
      params={postParams(post)}
      className={cn(
        CARD,
        small ? `flex gap-3 ${tw.cardPadSm}` : tw.cardPad,
        className
      )}
    >
      <QuoteMark slug={post.slug} small={small} />
      <span className="block min-w-0">
        <span className="sr-only">Follows up on </span>
        {post.excerpt ? (
          <q
            className={cn(
              "text-[var(--rd-text)] [quotes:none]",
              small
                ? "line-clamp-2 text-[0.875rem] leading-[1.5] text-[var(--rd-text-2)]"
                : "mt-4 line-clamp-6 text-[0.9375rem] leading-[1.55] text-pretty"
            )}
          >
            {post.excerpt}
          </q>
        ) : null}
        {small ? (
          <span className="mt-1 flex flex-wrap items-baseline gap-x-3 text-[0.8125rem] leading-[1.5]">
            {source}
          </span>
        ) : (
          <span className="mt-4 flex items-center gap-3">
            <PostCover
              post={post}
              size="row"
              className="h-10 w-[3.75rem] shrink-0"
            />
            <span className="flex min-w-0 flex-col text-[0.875rem] leading-[1.4]">
              {source}
            </span>
          </span>
        )}
      </span>
    </Link>
  );
}

/** The later post that picks up where `after` ends. */
export function PostFollowUp({
  post,
  after,
  className,
}: {
  post: Post;
  after: Post;
  className?: string;
}) {
  return (
    <Link
      data-slot="post-follow-up"
      to="/$year/$month/$slug/"
      params={postParams(post)}
      className={cn(CARD, "sm:grid sm:grid-cols-[2fr_3fr]", className)}
    >
      <PostCover
        post={post}
        size="lead"
        loading="lazy"
        className="aspect-[2/1] w-full sm:aspect-auto sm:h-full sm:min-h-44"
      />
      <span className={cn("flex min-w-0 flex-col justify-center", tw.cardPad)}>
        <span className={tw.time}>
          Follow-up, {timeBetween(post.date, after.date)}
        </span>
        <span className={cn(TITLE, "mt-1 text-[1.125rem] leading-[1.4]")}>
          {post.title}
        </span>
        {post.excerpt ? (
          <span className="mt-1.5 line-clamp-3 text-[0.875rem] leading-[1.5] text-[var(--rd-text-2)]">
            {post.excerpt}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
