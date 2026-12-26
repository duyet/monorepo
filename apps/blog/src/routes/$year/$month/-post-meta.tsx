import { SubscribeCapture } from "@duyet/components/subscribe/SubscribeCapture";
import { getSlug } from "@duyet/libs/getSlug";
import { cn } from "@duyet/libs/utils";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type CommentLink, CommentMenu } from "@/components/CommentMenu";
import { type ArticleLang, splitPostSlug } from "@/lib/translation";
import { tw } from "@/lib/tw";
import { LanguageSwitch } from "./-language-switch";
import { MarkdownMenuWrapper } from "./-markdown-menu-wrapper";
import type { LoadedPost } from "./-types";

/** What a post header gets, the default one or one from `designs/`. */
export interface PostHeaderProps {
  post: LoadedPost;
  lang?: ArticleLang;
  hasEnglish?: boolean;
}

function useHnCount(href: string | undefined): number | null {
  const id = href?.match(/item\?id=(\d+)/)?.[1];
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((item: { descendants?: number } | null) => {
        if (typeof item?.descendants === "number") setCount(item.descendants);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [id]);

  return count;
}

function commentLinks(post: LoadedPost, hnCount: number | null): CommentLink[] {
  const count =
    hnCount === null
      ? ""
      : ` · ${hnCount} ${hnCount === 1 ? "comment" : "comments"}`;
  const links: CommentLink[] = [];
  if (post.hackerNews) {
    links.push({
      href: post.hackerNews,
      label: `Hacker News${count} ↗`,
    });
  }
  if (post.x) {
    links.push({ href: post.x, label: "X ↗" });
  }
  if (links.length === 1 && post.hackerNews) {
    links[0] = { href: post.hackerNews, label: `Comment on HN${count} ↗` };
  }
  if (links.length === 1 && post.x && !post.hackerNews) {
    links[0] = { href: post.x, label: "Comment on X ↗" };
  }
  return links;
}

/** Date, category, language, markdown menu, subscribe and comments, in a row. */
export function PostMeta({
  post,
  lang = "vi",
  hasEnglish = false,
  className,
}: PostHeaderProps & { className?: string }) {
  const hnCount = useHnCount(post.hackerNews);
  const date = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const parts = splitPostSlug(post.slug);
  const showLanguage = hasEnglish && parts !== null;
  const markdownPath = post.slug.replace(/\.html$/, "");
  const markdownUrl =
    lang === "en"
      ? `/en${markdownPath.startsWith("/") ? markdownPath : `/${markdownPath}`}.md`
      : `${markdownPath.startsWith("/") ? markdownPath : `/${markdownPath}`}.md`;

  return (
    <div
      className={cn(
        tw.wrap,
        "mt-2 flex flex-wrap items-center justify-start gap-x-4 gap-y-2 text-left font-[family-name:var(--font-mono)] text-[0.75rem] text-[var(--rd-text-3)] min-[45rem]:justify-center",
        className
      )}
    >
      <span>
        {date} ·{" "}
        <Link
          to="/category/$category/"
          params={{ category: getSlug(post.category) }}
          className="text-inherit no-underline hover:text-[var(--rd-text)]"
        >
          {post.category}
        </Link>
      </span>
      {showLanguage && parts ? (
        <LanguageSwitch
          lang={lang}
          year={parts.year}
          month={parts.month}
          slug={parts.slug}
          child={parts.child}
        />
      ) : null}
      {post.markdown_content && (
        <MarkdownMenuWrapper
          markdownUrl={markdownUrl}
          markdownContent={post.markdown_content}
          dropUp={false}
        />
      )}
      <SubscribeCapture source="blog" />
      <CommentMenu links={commentLinks(post, hnCount)} />
    </div>
  );
}
