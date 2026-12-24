import { SubscribeCapture } from "@duyet/components/subscribe/SubscribeCapture";
import { formatReadingTime } from "@duyet/libs/date";
import { getSlug } from "@duyet/libs/getSlug";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PostCover } from "@/components/home/PostCover";
import { useBrokenImage } from "@/lib/hooks/use-broken-image";
import { type ArticleLang, splitPostSlug } from "@/lib/translation";
import { tw } from "@/lib/tw";
import { LanguageSwitch } from "./-language-switch";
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

export function PostHero({
  post,
  lang = "vi",
  hasEnglish = false,
}: {
  post: LoadedPost;
  lang?: ArticleLang;
  hasEnglish?: boolean;
}) {
  const { broken, image } = useBrokenImage(post.thumbnail);
  const date = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const readingTime = post.readingTime
    ? formatReadingTime(post.readingTime)
    : null;
  const parts = splitPostSlug(post.slug);
  const showLanguage = hasEnglish && parts !== null;
  const markdownPath = post.slug.replace(/\.html$/, "");
  const markdownUrl =
    lang === "en"
      ? `/en${markdownPath.startsWith("/") ? markdownPath : `/${markdownPath}`}.md`
      : `${markdownPath.startsWith("/") ? markdownPath : `/${markdownPath}`}.md`;

  return (
    <header className="pt-12">
      <h1 className="mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)] text-left text-[clamp(1.5rem,3.1vw,1.75rem)] font-medium leading-[1.2] tracking-[-0.025em] text-balance text-[var(--rd-text)] min-[45rem]:text-center">
        {post.title}
      </h1>

      <div className={`${tw.wrap} relative`}>
        <p
          className={`${tw.heroMeta} mb-0 justify-start text-left min-[45rem]:justify-center min-[45rem]:text-center`}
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
            {readingTime ? ` · ${readingTime}` : null}
          </span>
        </p>
        {showLanguage && parts ? (
          <div className="mt-1 flex justify-start min-[45rem]:absolute min-[45rem]:top-0 min-[45rem]:right-0 min-[45rem]:mt-0">
            <LanguageSwitch
              lang={lang}
              year={parts.year}
              month={parts.month}
              slug={parts.slug}
              child={parts.child}
            />
          </div>
        ) : null}
      </div>

      <div
        className={`${tw.wrap} mt-3 flex flex-wrap items-center gap-x-4 gap-y-2`}
      >
        {post.markdown_content && (
          <MarkdownMenuWrapper
            markdownUrl={markdownUrl}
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

      <div className={tw.wrap}>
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
            post={post}
            size="lead"
            className="mt-6 aspect-[5/2] w-full"
          />
        )}
      </div>
    </header>
  );
}
