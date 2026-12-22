import { Row } from "@duyet/components/editorial/Row";
import type { Post } from "@duyet/interfaces";
import { dateFormat } from "@duyet/libs/date";
import { getSlug } from "@duyet/libs/getSlug";
import { Link } from "@tanstack/react-router";
import { useCommentCounts } from "@/lib/hooks/use-comment-counts";
import { childParams, postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";
import { CatChip } from "./CatChip";
import { CommentCount } from "./CommentCount";
import { FeaturedPost } from "./FeaturedPost";
import { PostCover } from "./PostCover";

export const RECENT_LIMIT = 30;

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

const SUB_ROW =
  "group flex items-baseline gap-2.5 py-0.5 text-[0.875rem] leading-[1.5] no-underline max-sm:py-2";
const SUB_TITLE =
  "text-[var(--rd-text-2)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline";

/** Posts nested under another one: numbered, the first few in view. */
function Parts({ parts }: { parts: Post[] }) {
  const row = (part: Post, index: number) => (
    <Link
      key={part.slug}
      to="/$year/$month/$slug/$child/"
      params={childParams(part)}
      className={SUB_ROW}
    >
      <span className={tw.time}>{String(index + 1).padStart(2, "0")}</span>
      <span className={SUB_TITLE}>{part.title}</span>
    </Link>
  );
  const rest = parts.slice(PARTS_SHOWN);
  return (
    <>
      {parts.slice(0, PARTS_SHOWN).map(row)}
      {rest.length > 0 ? (
        <details>
          <summary className="cursor-pointer py-0.5 text-[0.8125rem] text-[var(--rd-text-3)] hover:text-[var(--rd-text)] max-sm:py-2">
            {rest.length} more {rest.length === 1 ? "part" : "parts"}
          </summary>
          {rest.map((part, i) => row(part, i + PARTS_SHOWN))}
        </details>
      ) : null}
    </>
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
        // The newest post opens the full list with a large cover.
        const lead = allCategory && index === 0;
        const first = index === (allCategory ? 1 : 0);
        const newYear =
          !lead &&
          (first || new Date(recent[index - 1].date).getFullYear() !== year);
        const children = childrenByParent[post.slug] ?? [];
        const quote = post.quote ? quoted[post.quote] : undefined;
        return (
          <div key={post.slug}>
            {newYear ? (
              <div className={`${tw.secHead} ${index === 0 ? "" : "mt-10"}`}>
                <h2 className={tw.secTitle}>{year}</h2>
                {first && allCategory ? (
                  <Link to="/archives/" className={tw.link}>
                    All {totalPosts} posts <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </div>
            ) : null}
            {lead ? (
              <FeaturedPost post={post} comments={commentCounts[post.slug]} />
            ) : (
              <Link
                to="/$year/$month/$slug/"
                params={postParams(post)}
                className={`${tw.row} grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 py-1.5`}
              >
                <PostCover post={post} size="row" className="h-12 w-[4.5rem]" />
                <Row
                  title={post.title}
                  desc={post.category}
                  meta={
                    <span className="inline-flex items-center gap-3">
                      <CommentCount count={commentCounts[post.slug]} />
                      {dateFormat(date, "dd MMM")}
                    </span>
                  }
                />
              </Link>
            )}
            {quote || children.length > 0 ? (
              <div className={lead ? "mt-2" : "mb-2 pl-[5.375rem]"}>
                {quote ? (
                  <Link
                    data-slot="post-quote"
                    to="/$year/$month/$slug/"
                    params={postParams(quote)}
                    className={SUB_ROW}
                  >
                    <span className="shrink-0 text-[var(--rd-text-3)]">
                      Follows up on
                    </span>
                    <span className={SUB_TITLE}>{quote.title}</span>
                  </Link>
                ) : null}
                <Parts parts={children} />
              </div>
            ) : null}
          </div>
        );
      })}

      {allCategory ? (
        <Link to="/archives/" className={`${tw.link} mt-6`}>
          All {totalPosts} posts <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <Link
          to="/category/$category/"
          params={{ category: getSlug(activeCategory) }}
          className={`${tw.link} mt-6`}
        >
          All {activeCount} in {activeCategory}{" "}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </section>
  );
}

export { PostList };
