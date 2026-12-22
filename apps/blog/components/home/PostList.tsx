import type { Post } from "@duyet/interfaces";
import { formatNumber } from "@duyet/libs";
import { dateFormat } from "@duyet/libs/date";
import { getSlug } from "@duyet/libs/getSlug";
import { Link } from "@tanstack/react-router";
import { PostCover } from "@/components/post/PostCover";
import { PostQuote } from "@/components/post/PostQuote";
import { useCommentCounts } from "@/lib/hooks/use-comment-counts";
import { childParams, postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";
import { CatChip } from "./CatChip";
import { CommentCount } from "./CommentCount";

export const RECENT_LIMIT = 12;

/** Parts shown under a post before the rest folds away. */
export const PARTS_SHOWN = 4;

interface PostListProps {
  filteredPosts: Post[];
  childrenByParent: Record<string, Post[]>;
  /** Posts that another post quotes, by slug. */
  quoted?: Record<string, Post>;
  activeCategory: string;
  categories: { name: string; count: number }[];
  setActiveCategory: (cat: string) => void;
  totalPosts: number;
}

/** Posts nested under another one: numbered, the first few in view. */
function Parts({ parts }: { parts: Post[] }) {
  const row = (part: Post, index: number) => (
    <Link
      key={part.slug}
      to="/$year/$month/$slug/$child/"
      params={childParams(part)}
      className="group flex items-baseline gap-3 py-1 text-[0.875rem] leading-[1.45] no-underline max-sm:py-2"
    >
      <span className="w-5 shrink-0 font-mono text-[0.75rem] text-[var(--rd-text-3)]">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="text-[var(--rd-text)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
        {part.title}
      </span>
    </Link>
  );
  const rest = parts.slice(PARTS_SHOWN);
  return (
    <div className="mt-3 bg-[var(--rd-surface)] px-4 py-3">
      {parts.slice(0, PARTS_SHOWN).map(row)}
      {rest.length > 0 ? (
        <details>
          <summary className="cursor-pointer py-1 text-[0.8125rem] text-[var(--rd-text-3)] hover:text-[var(--rd-text)] max-sm:py-2">
            {rest.length} more {rest.length === 1 ? "part" : "parts"}
          </summary>
          {rest.map((part, i) => row(part, i + PARTS_SHOWN))}
        </details>
      ) : null}
    </div>
  );
}

function PostList({
  filteredPosts,
  childrenByParent,
  quoted = {},
  activeCategory,
  categories,
  setActiveCategory,
  totalPosts,
}: PostListProps) {
  const recent = filteredPosts.slice(0, RECENT_LIMIT);
  // Discussion totals land after hydration; rows render without them first.
  const commentCounts = useCommentCounts(recent);
  const allCategory = activeCategory === "All";
  const activeCount =
    categories.find((cat) => cat.name === activeCategory)?.count ??
    filteredPosts.length;

  return (
    <section id="latest" aria-label="Latest posts" className={tw.section}>
      <div className="mb-6 flex gap-4 overflow-x-auto pr-12 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] whitespace-nowrap [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <CatChip
          name="All"
          active={allCategory}
          onClick={() => setActiveCategory("All")}
        />
        {categories.map((cat) => (
          <CatChip
            key={cat.name}
            name={cat.name}
            count={cat.count}
            active={activeCategory === cat.name}
            onClick={() => setActiveCategory(cat.name)}
          />
        ))}
      </div>

      {recent.map((post, index) => {
        const date = new Date(post.date);
        const year = date.getFullYear();
        const newYear =
          index === 0 ||
          new Date(recent[index - 1].date).getFullYear() !== year;
        const tokens =
          post.tokenCount || Math.round((post.readingTime ?? 1) * 200);
        const children = childrenByParent[post.slug];
        const quote = post.quote ? quoted[post.quote] : undefined;
        return (
          <article key={post.slug} className="mb-7">
            {newYear ? (
              <h2
                className={`m-0 mb-4 text-[2rem] leading-none font-medium tracking-[-0.04em] text-[var(--rd-text-4)] ${index === 0 ? "" : "mt-12"}`}
              >
                {year}
              </h2>
            ) : null}
            <Link
              to="/$year/$month/$slug/"
              params={postParams(post)}
              className="group grid grid-cols-[88px_minmax(0,1fr)] items-center gap-x-4 text-inherit no-underline sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]"
            >
              <PostCover post={post} className="h-16 w-full sm:h-20" />
              <span className="min-w-0">
                <span className="line-clamp-2 text-[1.125rem] leading-[1.3] font-medium tracking-[-0.015em] text-[var(--rd-text)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
                  {post.title}
                </span>
                <span className="mt-1 flex flex-wrap items-baseline gap-x-3 text-[0.8125rem] text-[var(--rd-text-3)]">
                  <span>{dateFormat(date, "dd MMM")}</span>
                  <span>{post.category}</span>
                  <span>{formatNumber(tokens)} tok</span>
                  <CommentCount count={commentCounts[post.slug]} />
                </span>
              </span>
            </Link>

            {quote || children?.length ? (
              <div className="sm:pl-[140px]">
                {quote ? (
                  <PostQuote
                    post={quote}
                    label="Follows up on"
                    className="mt-3"
                  />
                ) : null}
                {children?.length ? <Parts parts={children} /> : null}
              </div>
            ) : null}
          </article>
        );
      })}

      {allCategory ? (
        <Link to="/archives/" className={`${tw.link} mt-3`}>
          All {totalPosts} posts <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <Link
          to="/category/$category/"
          params={{ category: getSlug(activeCategory) }}
          className={`${tw.link} mt-3`}
        >
          All {activeCount} in {activeCategory}{" "}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </section>
  );
}

export { PostList };
