import { SubscribeCapture } from "@duyet/components/subscribe/SubscribeCapture";
import { formatReadingTime } from "@duyet/libs/date";
import { getSlug } from "@duyet/libs/getSlug";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PostCover } from "@/components/home/PostCover";
import { useBrokenImage } from "@/lib/hooks/use-broken-image";
import { tw } from "@/lib/tw";
import { MarkdownMenuWrapper } from "./-markdown-menu-wrapper";
import type { LoadedPost } from "./-types";

const commentLinkClass =
  "text-[0.8125rem] text-[var(--rd-text-3)] no-underline hover:text-[var(--rd-text)]";

const heroMediaClass = "mt-6 block h-auto w-full";

function HackerNewsLink({ href }: { href: string }) {
  const id = href.match(/item\?id=(\d+)/)?.[1];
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

  const label =
    count === null
      ? "Comment on HN ↗"
      : `Comment on HN · ${count} ${count === 1 ? "comment" : "comments"} ↗`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={commentLinkClass}
    >
      {label}
    </a>
  );
}

export function PostHero({ post }: { post: LoadedPost }) {
  const { broken, image } = useBrokenImage();
  const date = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const readingTime = post.readingTime
    ? formatReadingTime(post.readingTime)
    : null;

  return (
    <header className={`${tw.wrap} pt-12`}>
      <h1 className={tw.pageTitle}>{post.title}</h1>

      <p className={`${tw.time} mt-2 mb-0`}>
        {date} ·{" "}
        <Link
          to="/category/$category/"
          params={{ category: getSlug(post.category) }}
          className="text-inherit no-underline hover:text-[var(--rd-text)]"
        >
          {post.category}
        </Link>
        {readingTime ? ` · ${readingTime}` : null}
        {post.changelog && post.changelog.length > 0
          ? ` · updated ${post.changelog[0].date}`
          : null}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {post.markdown_content && (
          <MarkdownMenuWrapper
            markdownUrl={`${post.slug.replace(/\.html$/, "")}.md`}
            markdownContent={post.markdown_content}
            dropUp={false}
          />
        )}
        <SubscribeCapture source="blog" />
        {post.hackerNews && <HackerNewsLink href={post.hackerNews} />}
        {post.x && (
          <a
            href={post.x}
            target="_blank"
            rel="noopener noreferrer"
            className={commentLinkClass}
          >
            Comment on X ↗
          </a>
        )}
      </div>

      {post.video ? (
        <video
          src={post.video}
          autoPlay
          muted
          loop
          playsInline
          poster={post.thumbnail}
          className={heroMediaClass}
        />
      ) : post.thumbnail && !broken ? (
        <img
          {...image}
          src={post.thumbnail}
          alt={post.title}
          width={1024}
          height={576}
          loading="eager"
          className={heroMediaClass}
        />
      ) : (
        <PostCover
          post={{ slug: post.slug }}
          size="lead"
          className="mt-6 aspect-[5/2] w-full"
        />
      )}
    </header>
  );
}
