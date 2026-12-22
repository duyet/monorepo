import { type ReactNode, useEffect, useState } from "react";
import { categoryGlyph, PixelTile } from "@duyet/components/editorial/PixelGlyph";
import { SubscribeCapture } from "@duyet/components/subscribe/SubscribeCapture";
import { formatReadingTime } from "@duyet/libs/date";
import { getSlug } from "@duyet/libs/getSlug";
import { Link } from "@tanstack/react-router";
import { tw } from "@/lib/tw";
import { MarkdownMenuWrapper } from "./-markdown-menu-wrapper";
import type { LoadedPost } from "./-types";

const commentLinkClass =
  "font-mono text-[var(--rd-text-3)] text-[12.5px] underline underline-offset-4 decoration-[var(--rd-border)] hover:text-[var(--rd-text)] transition-colors";

const heroMediaClass =
  "relative left-1/2 mt-10 block aspect-video max-h-[88vh] w-[92vw] max-w-[1024px] -translate-x-1/2 object-contain";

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
  const date = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const readingTime = post.readingTime
    ? formatReadingTime(post.readingTime)
    : null;

  return (
    <header className="px-[var(--rd-pad)] pt-[clamp(2.5rem,6vw,4.5rem)]">
      <div className="mx-auto max-w-[68ch]">
        <PixelTile name={categoryGlyph(post.category)} />
        <h1 className={`${tw.pageTitle} mt-7`}>{post.title}</h1>

        <dl className="mt-7 mb-0 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          <MetaItem label="Category">
            <Link
              to="/category/$category/"
              params={{ category: getSlug(post.category) }}
              className="text-inherit no-underline hover:text-[var(--rd-accent-ink)]"
            >
              {post.category}
            </Link>
          </MetaItem>
          <MetaItem label="Published">{date}</MetaItem>
          {readingTime ? (
            <MetaItem label="Read">{readingTime}</MetaItem>
          ) : null}
          {post.changelog && post.changelog.length > 0 ? (
            <MetaItem label={`${post.changelog.length} updates`}>
              updated {post.changelog[0].date}
            </MetaItem>
          ) : null}
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[var(--rd-line)] pb-6">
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
      </div>

      {/* Hero media: wider than the text column, capped to the viewport
          height like in-body images. */}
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
      ) : post.thumbnail ? (
        <img
          src={post.thumbnail}
          alt={post.title}
          width={1024}
          height={576}
          loading="eager"
          className={heroMediaClass}
        />
      ) : null}
    </header>
  );
}

function MetaItem({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className={tw.eyebrow}>{label}</dt>
      <dd className="m-0 text-[0.9375rem] text-[var(--rd-text)]">{children}</dd>
    </div>
  );
}
