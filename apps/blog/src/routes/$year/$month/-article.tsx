import type { Post, Series } from "@duyet/interfaces";
import { PostFollowUp, PostQuote } from "@/components/post/PostQuote";
import { ReadingProgress } from "@/components/post/ReadingProgress";
import type { ArticleData, ChildArticleData } from "@/lib/load-article";
import type { ChildNavItem } from "@/lib/posts";
import { ChildBreadcrumb } from "./-breadcrumb";
import { Chapters } from "./-chapters";
import Content from "./-content";
import { PostFooter } from "./-post-footer";
import { PostHero } from "./-post-hero";
import { TableOfContents } from "./-toc";

export function ArticleView({ data }: { data: ArticleData }) {
  const { post, series, related, children, quoted, followUps } = data;
  const hasChildren = children.length > 0;

  return (
    <div className="post-reader overflow-x-hidden pb-0" lang={data.contentLang}>
      <ReadingProgress />
      <PostHero post={post} lang={data.lang} hasEnglish={data.hasEnglish} />

      <div className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-14">
        {quoted ? (
          <PostQuote post={quoted} by={post} className="mt-7 mb-8" />
        ) : null}
        <div className="post-body min-w-0">
          <Content post={post} />
        </div>
        {followUps.map((next) => (
          <PostFollowUp
            key={next.slug}
            post={next}
            after={post}
            className="mt-10"
          />
        ))}
      </div>

      {hasChildren && <Chapters chapters={children} parentSlug={post.slug} />}

      {!hasChildren && post.headings && post.headings.length > 0 && (
        <TableOfContents headings={post.headings} />
      )}

      <PostFooter post={post} series={series} related={related} />
    </div>
  );
}

export function ChildArticleView({
  data,
}: {
  data: ChildArticleData & {
    parentTitle: string;
    siblings: ChildNavItem[];
    series: Series | null;
    related: Post[];
  };
}) {
  const { post, parentTitle, siblings, series, related } = data;

  return (
    <div className="post-reader overflow-x-hidden pb-0" lang={data.contentLang}>
      <ReadingProgress />
      <ChildBreadcrumb
        parentTitle={parentTitle}
        parentSlug={post.parent ?? ""}
        currentTitle={post.title}
        siblings={siblings}
      />
      <PostHero post={post} lang={data.lang} hasEnglish={data.hasEnglish} />

      <div className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-14">
        <div className="post-body min-w-0">
          <Content post={post} />
        </div>
      </div>

      {post.headings && post.headings.length > 0 && (
        <TableOfContents headings={post.headings} />
      )}

      <PostFooter post={post} series={series} related={related} />
    </div>
  );
}
