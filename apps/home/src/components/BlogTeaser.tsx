import { Reveal } from "@duyet/components";
import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artFor } from "@duyet/components/art/arts";
import { GLYPH_NAMES, Glyph } from "@duyet/components/art/Glyph";
import {
  Blocks,
  BlockText,
  block,
  toneAt,
} from "@duyet/components/editorial/Block";
import { tw } from "../lib/tw";

const BLOG = "https://blog.duyet.net";

interface TeaserPost {
  slug: string;
  title: string;
  date: string;
  thumbnail?: string;
}

interface BlogTeaserProps {
  posts: TeaserPost[];
  postsPerYear: Record<string, number>;
  notes: { id: string; title: string; date: string }[];
}

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** "04 Oct". Reads the calendar day, whatever the visitor's time zone. */
function shortDate(date: string): string {
  const [, month, day] = date.slice(0, 10).split("-");
  return `${day} ${MONTHS[Number(month) - 1]}`;
}

/** The post's own picture, or a drawn one that is always the same for it. */
function Cover({ post, className }: { post: TeaserPost; className: string }) {
  const thumbnail = post.thumbnail?.trim();
  if (!thumbnail) {
    return (
      <ArtCanvas art={artFor(post.slug)} play="hover" className={className} />
    );
  }
  return (
    <img
      src={new URL(thumbnail, BLOG).href}
      alt=""
      loading="lazy"
      className={`block object-cover object-top ${className}`}
    />
  );
}

function YearBars({ perYear }: { perYear: Record<string, number> }) {
  const years = Object.entries(perYear).sort(([a], [b]) => a.localeCompare(b));
  const most = Math.max(...years.map(([, count]) => count));
  return (
    <span className="block">
      <span aria-hidden="true" className="flex h-16 items-end gap-1">
        {years.map(([year, count]) => (
          <span
            key={year}
            title={`${year}: ${count}`}
            className="min-h-1 flex-1 bg-current"
            style={{ height: `${Math.round((count / most) * 100)}%` }}
          />
        ))}
      </span>
      <span className="mt-1.5 flex justify-between text-[0.75rem] text-[var(--rd-text-3)]">
        <span>{years[0]?.[0]}</span>
        <span>{years.at(-1)?.[0]}</span>
      </span>
    </span>
  );
}

function SectionTitle({
  title,
  label,
  href,
}: {
  title: string;
  label: string;
  href: string;
}) {
  return (
    <div className={tw.secHead}>
      <h2 className={tw.secTitle}>{title}</h2>
      <a href={href} target="_blank" rel="noreferrer" className={tw.link}>
        {label} <span aria-hidden="true">→</span>
      </a>
    </div>
  );
}

export function BlogTeaser({ posts, postsPerYear, notes }: BlogTeaserProps) {
  const [latest, ...rest] = posts;
  const total = Object.values(postsPerYear).reduce((sum, n) => sum + n, 0);
  return (
    <>
      <section className={`${tw.wrap} mt-16`}>
        <Reveal>
          <SectionTitle
            title="From the blog"
            label="blog.duyet.net"
            href={BLOG}
          />
          <Blocks>
            {latest ? (
              <a
                {...block({ span: 4, className: "p-0 gap-0" })}
                href={`${BLOG}${latest.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                <Cover post={latest} className="h-48 w-full" />
                <span className="block p-5">
                  <BlockText
                    label={shortDate(latest.date)}
                    title={latest.title}
                  />
                </span>
              </a>
            ) : null}
            <a
              {...block({
                tone: "night",
                span: 2,
                className: "max-sm:col-span-2",
              })}
              href={`${BLOG}/archives/`}
              target="_blank"
              rel="noreferrer"
            >
              <BlockText size="xl" title={total} note="posts since 2015" />
              <YearBars perYear={postsPerYear} />
            </a>
          </Blocks>
          <div className="mt-5 grid gap-1">
            {rest.map((post) => (
              <a
                key={post.slug}
                href={`${BLOG}${post.slug}`}
                target="_blank"
                rel="noreferrer"
                className={`${tw.row} grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-x-4`}
              >
                <Cover post={post} className="h-12 w-16" />
                <span className={`${tw.rowTitle} line-clamp-2`}>
                  {post.title}
                </span>
                <span className={tw.rowMeta}>{shortDate(post.date)}</span>
              </a>
            ))}
          </div>
        </Reveal>
      </section>

      <section className={`${tw.wrap} mt-16`}>
        <Reveal>
          <SectionTitle
            title="Notes"
            label="All notes"
            href={`${BLOG}/notes/`}
          />
          <Blocks>
            {notes.map((note, i) => (
              <a
                key={note.id}
                {...block({ tone: toneAt(i), span: i % 3 === 0 ? 4 : 2 })}
                href={`${BLOG}/note/${note.id}/`}
                target="_blank"
                rel="noreferrer"
              >
                <Glyph
                  name={GLYPH_NAMES[(i + 1) % GLYPH_NAMES.length]}
                  seed={i}
                  className="size-14"
                />
                <BlockText
                  size={i % 3 === 0 ? "md" : "sm"}
                  title={note.title}
                  note={shortDate(note.date)}
                />
              </a>
            ))}
          </Blocks>
        </Reveal>
      </section>
    </>
  );
}
