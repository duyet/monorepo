import { useEffect, useState } from "react";
import type { Post } from "@duyet/interfaces";
import { fetchCommentCounts } from "@/lib/comment-counts";

/**
 * Comment totals per slug for `posts`, resolved after hydration.
 *
 * Empty until the discussion APIs answer, so the prerendered markup is what
 * ships and the totals only ever add to it. The effect re-runs when the slugs
 * change (a category filter swap); cached threads answer from memory, so
 * that costs no network. It must not depend on the array itself: callers
 * slice a new one on every render, and each answer renders again.
 */
export function useCommentCounts(posts: Post[]): Record<string, number> {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const key = posts.map((post) => post.slug).join();

  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` stands for `posts`, see above.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void fetchCommentCounts(posts, { signal: controller.signal }).then(
      (totals) => {
        if (active) setCounts(totals);
      }
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [key]);

  return counts;
}
