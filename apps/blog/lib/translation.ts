import { getReadingTime } from "@duyet/libs/date";

export type ArticleLang = "vi" | "en";

export type EnglishArticle = {
  title: string;
  description: string;
  content: string;
  html?: string;
  readingTime: number;
};

const VIETNAMESE =
  /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;

/** True when the text contains Vietnamese letters, not just an English post that mentions a name. */
export function hasVietnamese(text: string): boolean {
  return VIETNAMESE.test(text);
}

/** `/2015/02/github-la-gi.html` → `/2015/02/github-la-gi`. */
export function canonicalSlug(slug: string): string {
  const clean = slug.replace(/\.(md|html|mdx)$/, "");
  return clean.startsWith("/") ? clean : `/${clean}`;
}

/** `/2015/02/github-la-gi` → `2015-02-github-la-gi`. */
export function articleKey(slug: string): string {
  return canonicalSlug(slug).replace(/^\//, "").replace(/\//g, "-");
}

export function englishJsonPath(slug: string): string {
  return `posts-en/${articleKey(slug)}.json`;
}

export function splitPostSlug(slug: string): {
  year: string;
  month: string;
  slug: string;
  child?: string;
} | null {
  const parts = canonicalSlug(slug).replace(/^\//, "").split("/");
  if (parts.length < 3) return null;
  const [year, month, postSlug, child] = parts;
  if (!year || !month || !postSlug) return null;
  return child ? { year, month, slug: postSlug, child } : { year, month, slug: postSlug };
}

export function languageAlternateLinks(slug: string): Array<{
  rel: "alternate";
  hreflang: string;
  href: string;
}> {
  const path = canonicalSlug(slug);
  const vi = `https://blog.duyet.net${path}`;
  const en = `https://blog.duyet.net/en${path}`;
  return [
    { rel: "alternate", hreflang: "vi", href: vi },
    { rel: "alternate", hreflang: "en", href: en },
    { rel: "alternate", hreflang: "x-default", href: vi },
  ];
}

function unquote(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1).replace(/\\"/g, '"');
  }
  return value;
}

function frontValue(frontmatter: string, key: string): string {
  for (const line of frontmatter.split(/\r?\n/)) {
    const match = line.match(new RegExp(`^${key}:\\s*(.*)$`));
    if (match?.[1] !== undefined) return unquote(match[1].trim());
  }
  return "";
}

/** Translation files are `title` + `description` and a markdown body. */
export function parseTranslation(raw: string): {
  title: string;
  description: string;
  body: string;
} {
  const text = raw.replace(/^\uFEFF/, "");
  if (!text.startsWith("---")) {
    return { title: "", description: "", body: text.trim() };
  }
  const end = text.indexOf("\n---", 3);
  if (end === -1) return { title: "", description: "", body: text.trim() };
  const frontmatter = text.slice(text.indexOf("\n") + 1, end);
  const body = text.slice(end + 4).trim();
  return {
    title: frontValue(frontmatter, "title"),
    description: frontValue(frontmatter, "description"),
    body,
  };
}

/** Same minute count the Vietnamese post uses: 200 words, plus two minutes per code fence. */
export function readingMinutes(markdown: string): number {
  const wordCount = markdown.split(/\s+/).filter((word) => word.length > 0).length;
  const codeBlockCount = markdown.includes("```")
    ? (markdown.match(/```[\s\S]*?```/g) || []).length
    : 0;
  return getReadingTime(wordCount, codeBlockCount);
}
