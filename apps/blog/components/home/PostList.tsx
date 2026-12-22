import { Row } from "@duyet/components/editorial/Row";
import type { Post } from "@duyet/interfaces";
import { formatNumber } from "@duyet/libs";
import { dateFormat } from "@duyet/libs/date";
import { getSlug } from "@duyet/libs/getSlug";
import { Link } from "@tanstack/react-router";
import { useCommentCounts } from "@/lib/hooks/use-comment-counts";
import { postParams } from "@/lib/post-params";
import { tw } from "@/lib/tw";
import { CatChip } from "./CatChip";
import { CommentCount } from "./CommentCount";

export const RECENT_LIMIT = 10;

interface ChildParamsResult {
  year: string;
  month: string;
  slug: string;
  child: string;
}

function childParams(post: Post): ChildParamsResult {
  // child slug e.g. "/2026/01/coding-agent/claude-code"
  const parts = post.slug.replace(/^\//, "").split("/");
  return {
    year: parts[0],
    month: parts[1],
    // Everything between the month and the last segment is the parent path.
    // The router's `/$year/$month/$slug/$child` only has room for one parent
    // segment, so this collapses deeper nesting rather than dropping it.
    slug: parts.slice(2, -1).join("/"),
    child: parts[parts.length - 1],
  };
}

interface PostListProps {
  filteredPosts: Post[];
  childrenByParent: Record<string, Post[]>;
  activeCategory: string;
  categories: { name: string; count: number }[];
  setActiveCategory: (cat: string) => void;
  totalPosts: number;
}

function PostList({
  filteredPosts,
  childrenByParent,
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
      <div className="mb-3 flex gap-4 overflow-x-auto pr-12 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] whitespace-nowrap [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
        return (
          <div key={post.slug}>
            {newYear ? (
              <h2
                className={`${tw.secTitle} ${index === 0 ? "" : "mt-6"} mb-1`}
              >
                {year}
              </h2>
            ) : null}
            <Link
              to="/$year/$month/$slug/"
              params={postParams(post)}
              className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
            >
              <Row
                title={post.title}
                desc={
                  <span className="inline-flex items-baseline gap-2">
                    <span>{post.category}</span>
                    <span>{formatNumber(tokens)} tok</span>
                    <CommentCount count={commentCounts[post.slug]} />
                  </span>
                }
                meta={dateFormat(date, "dd MMM")}
              />
            </Link>

            {children && children.length > 0 ? (
              <details className="pl-4">
                <summary className="cursor-pointer py-1 text-[0.8125rem] text-[var(--rd-text-3)] hover:text-[var(--rd-text)] max-sm:py-2">
                  {children.length} parts
                </summary>
                <div className="flex flex-col pb-1 pl-4">
                  {children.map((child) => (
                    <Link
                      key={child.slug}
                      to="/$year/$month/$slug/$child/"
                      params={childParams(child)}
                      className="truncate py-0.5 text-[0.8125rem] text-[var(--rd-text-2)] no-underline hover:text-[var(--rd-text)] max-sm:py-2"
                    >
                      {child.title}
                    </Link>
                  ))}
                </div>
              </details>
            ) : null}
          </div>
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
