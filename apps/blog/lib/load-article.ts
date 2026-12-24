import type { Post, Series } from "@duyet/interfaces";
import { extractHeadings } from "@duyet/libs/extractHeadings";
import { notFound } from "@tanstack/react-router";
import { buildArticleHead } from "@/lib/head";
import { ogAbsolute, ogCardPath } from "@/lib/og";
import {
  fetchAllPosts,
  fetchEnglishArticle,
  fetchEnglishSlugs,
  getChildren,
  getPostBySlug,
  getRelatedPosts,
  getSeries,
  getThread,
  toChildNavItem,
  type ChildNavItem,
} from "@/lib/posts";
import { resolveArticleHtml } from "@/lib/resolve-article-html";
import {
  canonicalSlug,
  hasVietnamese,
  languageAlternateLinks,
  type ArticleLang,
} from "@/lib/translation";
import { TWITTER_WIDGETS_SRC } from "@/lib/x-embed";
import type { LoadedPost } from "../src/routes/$year/$month/-types";

type SourcePost = Post & {
  content?: string;
  html?: string;
  isMDX?: boolean;
};

export type ArticleData = {
  post: LoadedPost;
  series: Series | null;
  related: Post[];
  children: Post[];
  quoted: Post | null;
  followUps: Post[];
  lang: ArticleLang;
  hasEnglish: boolean;
  contentLang: "vi" | "en";
};

export type ChildArticleData = {
  post: LoadedPost;
  parentTitle: string;
  siblings: ChildNavItem[];
  series: Series | null;
  related: Post[];
  lang: ArticleLang;
  hasEnglish: boolean;
  contentLang: "vi" | "en";
};

function clean(segment: string): string {
  return segment.replace(/\.(md|html)$/, "");
}

const REPO =
  import.meta.env.VITE_GITHUB_REPO_URL || "https://github.com/duyet/monorepo";

function editUrl(
  file: string,
  lang: ArticleLang,
): string {
  const root = lang === "en" ? "_translations" : "_posts";
  return `${REPO}/edit/main/apps/blog/${root}/${file}`;
}

async function localize(
  post: SourcePost,
  lang: ArticleLang,
): Promise<{
  post: SourcePost;
  hasEnglish: boolean;
  contentLang: "vi" | "en";
} | null> {
  const slug = canonicalSlug(post.slug);
  const hasEnglish = (await fetchEnglishSlugs()).has(slug);
  if (lang !== "en") {
    const contentLang = hasVietnamese(`${post.title}\n${post.content ?? ""}`)
      ? "vi"
      : "en";
    return { post, hasEnglish, contentLang };
  }
  const english = await fetchEnglishArticle(slug);
  if (!english) return null;
  return {
    post: {
      ...post,
      title: english.title,
      excerpt: english.description,
      content: english.content,
      html: english.html,
      readingTime: english.readingTime,
      isMDX: false,
    },
    hasEnglish: true,
    contentLang: "en",
  };
}

export async function loadPostArticle(
  params: { year: string; month: string; slug: string },
  lang: ArticleLang,
): Promise<ArticleData> {
  const year = params.year;
  const month = params.month;
  const slug = clean(params.slug);
  const slugPath = `${year}/${month}/${slug}`;

  let loaded: SourcePost;
  try {
    loaded = await getPostBySlug(slugPath);
  } catch {
    throw notFound();
  }

  const localized = await localize(loaded, lang);
  if (!localized) throw notFound();
  const postWithContent = localized.post;

  const markdownContent = postWithContent.content || "";
  const headings = await extractHeadings(markdownContent);
  const { htmlContent, mdxSource } = await resolveArticleHtml(postWithContent);
  const series = postWithContent.series
    ? await getSeries({ name: postWithContent.series as string })
    : null;
  const related = await getRelatedPosts(postWithContent, 3);
  const children = await getChildren(postWithContent.slug);
  const { quoted, followUps } = await getThread(postWithContent);

  const post: LoadedPost = {
    ...postWithContent,
    content: htmlContent,
    mdxSource,
    headings,
    markdown_content: markdownContent,
    edit_url: editUrl(`${year}/${month}/${slug}.md`, lang),
  };

  return {
    post,
    series,
    related,
    children,
    quoted,
    followUps,
    lang,
    hasEnglish: localized.hasEnglish,
    contentLang: localized.contentLang,
  };
}

export async function loadChildArticle(
  params: { year: string; month: string; slug: string; child: string },
  lang: ArticleLang,
): Promise<ChildArticleData> {
  const year = params.year;
  const month = params.month;
  const slug = clean(params.slug);
  const child = clean(params.child);
  const slugPath = `${year}/${month}/${slug}/${child}`;

  let loaded: SourcePost;
  try {
    loaded = await getPostBySlug(slugPath);
  } catch {
    throw notFound();
  }
  if (!loaded.parent) throw notFound();

  const localized = await localize(loaded, lang);
  if (!localized) throw notFound();
  const postWithContent = localized.post;

  const markdownContent = postWithContent.content || "";
  const headings = await extractHeadings(markdownContent);
  const sourceExt = lang === "en" || !postWithContent.isMDX ? "md" : "mdx";
  const { htmlContent, mdxSource } = await resolveArticleHtml(postWithContent);
  const related = await getRelatedPosts(postWithContent, 3);

  let parentTitle = "Overview";
  let series: Series | null = null;
  try {
    const posts = await fetchAllPosts();
    const parent = posts.find((p) => p.slug === postWithContent.parent);
    if (parent?.title) parentTitle = parent.title;
    if (parent?.series) {
      series = await getSeries({ name: parent.series as string });
    }
  } catch {
    // keep fallback
  }

  const siblings = postWithContent.parent
    ? await getChildren(postWithContent.parent)
    : [];

  const post: LoadedPost = {
    ...postWithContent,
    content: htmlContent,
    mdxSource,
    headings,
    markdown_content: markdownContent,
    edit_url: editUrl(`${year}/${month}/${slug}/${child}.${sourceExt}`, lang),
  };

  return {
    post,
    parentTitle,
    siblings: siblings.map(toChildNavItem),
    series,
    related,
    lang,
    hasEnglish: localized.hasEnglish,
    contentLang: localized.contentLang,
  };
}

function withAlternates<T extends { links: Array<Record<string, unknown>> }>(
  head: T,
  path: string,
  hasEnglish: boolean | undefined,
): T {
  if (hasEnglish) head.links.push(...languageAlternateLinks(path));
  return head;
}

export function postArticleHead(
  params: { year: string; month: string; slug: string },
  data: { post?: Post; hasEnglish?: boolean } | undefined,
  lang: ArticleLang,
) {
  const slug = clean(params.slug);
  const post = data?.post;
  const path = `/${params.year}/${params.month}/${slug}`;
  const origin = "https://blog.duyet.net";
  const url = lang === "en" ? `${origin}/en${path}` : `${origin}${path}`;
  const head = buildArticleHead({
    title: post?.title || slug.replace(/-/g, " "),
    description: post?.excerpt ?? "",
    url,
    image: ogAbsolute(ogCardPath(path)),
    markdownHref: `${url}.md`,
    datePublished: post?.date,
    scripts: [{ src: TWITTER_WIDGETS_SRC, async: true }],
  });
  return withAlternates(head, path, data?.hasEnglish);
}

export function childArticleHead(
  params: { year: string; month: string; slug: string; child: string },
  data: { post?: Post & { isMDX?: boolean }; hasEnglish?: boolean } | undefined,
  lang: ArticleLang,
) {
  const slug = clean(params.slug);
  const child = clean(params.child);
  const post = data?.post;
  const path = `/${params.year}/${params.month}/${slug}/${child}`;
  const origin = "https://blog.duyet.net";
  const url = lang === "en" ? `${origin}/en${path}` : `${origin}${path}`;
  const ext = lang === "en" || !post?.isMDX ? "md" : "mdx";
  const head = buildArticleHead({
    title: post?.title || child.replace(/-/g, " "),
    description: post?.excerpt ?? "",
    url,
    image: ogAbsolute(ogCardPath(path)),
    markdownHref: `${url}.${ext}`,
    datePublished: post?.date,
  });
  return withAlternates(head, path, data?.hasEnglish);
}
