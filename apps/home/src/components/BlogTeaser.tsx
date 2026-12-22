import {
  categoryGlyph,
  PixelGlyph,
  PixelTile,
} from "@duyet/components/editorial/PixelGlyph";
import { Row } from "@duyet/components/editorial/Row";
import { tw } from "../lib/tw";

interface BlogPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  excerpt: string;
  readingTime?: number;
  thumbnail?: string;
}

interface Note {
  id: string;
  title: string;
  date: string;
  excerpt: string;
}

interface BlogTeaserProps {
  featuredPost: BlogPost;
  recentPosts: BlogPost[];
  notes?: Note[];
}

function formatTime(dateStr: string): string {
  const calendar = dateStr.slice(0, 10);
  const local = /^\d{4}-\d{2}-\d{2}$/.test(calendar)
    ? new Date(`${calendar}T00:00:00`)
    : new Date(dateStr);
  return local.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function shortDate(dateStr: string): string {
  return formatTime(dateStr).replace(/,\s*\d{4}$/, "");
}

function mediaUrl(path?: string): string | undefined {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  return `https://blog.duyet.net${path}`;
}

function metaLine(post: BlogPost): string {
  const parts = [formatTime(post.date)];
  if (post.readingTime) parts.push(`${post.readingTime} min`);
  return parts.join(" · ");
}

export function BlogTeaser({
  featuredPost,
  recentPosts,
  notes,
}: BlogTeaserProps) {
  if (!featuredPost) return null;

  const thumb = mediaUrl(featuredPost.thumbnail);
  const more = recentPosts.slice(0, 4);
  const postCols = `${tw.row} grid-cols-[1.5rem_4rem_minmax(0,1fr)]`;
  const noteCols = `${tw.row} grid-cols-[4rem_minmax(0,1fr)]`;

  return (
    <div>
      <article className="grid items-start gap-6 border-y border-[var(--rd-line)] py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
        <div className="min-w-0">
          <p className={`${tw.time} m-0`}>
            {featuredPost.category} · {metaLine(featuredPost)}
          </p>
          <h3 className="m-0 mt-2 text-[1.375rem] font-medium tracking-[-0.015em] leading-[1.25] text-balance">
            <a
              href={`https://blog.duyet.net${featuredPost.slug}`}
              target="_blank"
              rel="noreferrer"
              className="text-inherit no-underline hover:text-[var(--rd-accent-ink)]"
            >
              {featuredPost.title}
            </a>
          </h3>
          {featuredPost.excerpt ? (
            <p className={`${tw.rowDesc} m-0 mt-2 line-clamp-3`}>
              {featuredPost.excerpt}
            </p>
          ) : null}
        </div>
        {thumb ? (
          <img
            src={thumb}
            alt=""
            loading="lazy"
            className="aspect-[3/2] w-full border border-[var(--rd-border)] object-cover object-top max-sm:order-first"
          />
        ) : (
          <PixelTile
            name={categoryGlyph(featuredPost.category)}
            className="max-sm:order-first sm:h-28 sm:w-28 sm:justify-self-end"
          />
        )}
      </article>

      {more.map((post) => (
        <a
          key={post.slug}
          href={`https://blog.duyet.net${post.slug}`}
          target="_blank"
          rel="noreferrer"
          className={postCols}
        >
          <PixelGlyph
            name={categoryGlyph(post.category)}
            className="text-[var(--rd-text-3)] transition-colors group-hover:text-[var(--rd-accent)]"
          />
          <Row lead={shortDate(post.date)} title={post.title} />
        </a>
      ))}

      {notes && notes.length > 0 ? (
        <>
          <div className="mt-10 mb-1 flex items-center justify-between">
            <p className={`${tw.eyebrow} mb-0`}>Quick notes</p>
            <a
              href="https://blog.duyet.net/notes/"
              target="_blank"
              rel="noreferrer"
              className={tw.link}
            >
              All notes →
            </a>
          </div>
          {notes.slice(0, 3).map((note) => (
            <a
              key={`${note.id}-${note.date}`}
              href={`https://blog.duyet.net/note/${note.id}/`}
              target="_blank"
              rel="noreferrer"
              className={noteCols}
            >
              <Row lead={shortDate(note.date)} title={note.title} />
            </a>
          ))}
        </>
      ) : null}
    </div>
  );
}
