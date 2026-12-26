// Not re-exported from the package entry — only `Post.changelog` uses it.
type ChangelogEntry = {
  date: string;
  note: string;
};

export type Post = {
  slug: string;
  title: string;
  date: Date;
  category: string;
  category_slug: string;
  tags: string[];
  tags_slug: string[];
  featured: boolean;
  thumbnail?: string;
  /** A finished 1200x630 PNG under `public/`, used as the social card as is. */
  ogImage?: string;
  /** A folder in `apps/blog/designs` that gives this post its own look. */
  design?: string;
  video?: string;
  author?: string;
  content?: string;
  excerpt?: string;
  edit_url?: string;
  series?: string;
  snippet?: string;
  /** X (Twitter) status URL for commenting on this post. */
  x?: string;
  /** Hacker News thread URL for commenting on this post. */
  hackerNews?: string;
  path?: string;
  isMDX?: boolean;
  mdxCode?: string;
  readingTime?: number;
  tokenCount?: number;
  changelog?: ChangelogEntry[];
  /**
   * Set on a child post: the slug of its parent overview post
   * (e.g. "/2026/01/coding-agent").
   */
  parent?: string;
  /**
   * Set on a parent post: the ordered last-segment slugs of its child posts
   * (e.g. ["claude-code", "plan-mode", ...]).
   */
  parts?: string[];
  /**
   * Set on a follow-up: the slug of the earlier post it continues
   * (e.g. "/2026/06/agent-sandbox-on-kubernetes"). Shown as a quoted card.
   */
  quote?: string;
};

export interface TagCount {
  [key: string]: number;
}

export interface CategoryCount {
  [key: string]: number;
}

export interface Series {
  name: string;
  slug: string;
  posts: Post[];
}
