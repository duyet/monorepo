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
  const rowCols = `${tw.row} grid-cols-[3.5rem_minmax(0,1fr)]`;

  return (
    <div className="grid items-start gap-x-12 gap-y-8 min-[900px]:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
      <article className="min-w-0">
        {thumb ? (
          <div className="overflow-hidden rounded-[var(--rd-r)] bg-[var(--rd-bg-sub)]">
            <img src={thumb} alt="" loading="lazy" className="aspect-[2/1] w-full object-cover object-top" />
          </div>
        ) : null}
        <p className={`${tw.time} mt-4 mb-0 uppercase`}>
          {featuredPost.category} · {metaLine(featuredPost)}
        </p>
        <h3 className="m-0 mt-1.5 font-[family-name:var(--font-display)] text-[clamp(1.25rem,2vw,1.55rem)] font-normal tracking-[-0.03em] leading-[1.2]">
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
          <p className="m-0 mt-2 line-clamp-2 text-[0.9rem] leading-[1.55] text-[var(--rd-text-2)]">
            {featuredPost.excerpt}
          </p>
        ) : null}
      </article>

      <div className="min-w-0">
        {more.map((post) => (
          <a
            key={post.slug}
            href={`https://blog.duyet.net${post.slug}`}
            target="_blank"
            rel="noreferrer"
            className={rowCols}
          >
            <Row lead={shortDate(post.date)} title={post.title} />
          </a>
        ))}

        {notes && notes.length > 0 ? (
          <>
            <div className="mt-7 mb-1 flex items-center justify-between">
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
                className={rowCols}
              >
                <Row lead={shortDate(note.date)} title={note.title} />
              </a>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}
