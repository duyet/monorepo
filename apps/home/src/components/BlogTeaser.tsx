import { Reveal } from "@duyet/components";
import { Row } from "@duyet/components/editorial/Row";
import { tw } from "../lib/tw";

const BLOG = "https://blog.duyet.net";

interface Item {
  href: string;
  title: string;
  date: string;
}

interface BlogTeaserProps {
  posts: { slug: string; title: string; date: string }[];
  notes: { id: string; title: string; date: string }[];
}

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** "04 Oct". Reads the calendar day, whatever the visitor's time zone. */
function shortDate(date: string): string {
  const [, month, day] = date.slice(0, 10).split("-");
  return `${day} ${MONTHS[Number(month) - 1]}`;
}

function List({
  title,
  label,
  href,
  items,
}: {
  title: string;
  label: string;
  href: string;
  items: Item[];
}) {
  return (
    <section className={`${tw.wrap} mt-12`}>
      <Reveal>
        <div className={tw.secHead}>
          <h2 className={tw.secTitle}>{title}</h2>
          <a href={href} target="_blank" rel="noreferrer" className={tw.link}>
            {label} <span aria-hidden="true">→</span>
          </a>
        </div>
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
          >
            <Row title={item.title} meta={shortDate(item.date)} />
          </a>
        ))}
      </Reveal>
    </section>
  );
}

export function BlogTeaser({ posts, notes }: BlogTeaserProps) {
  return (
    <>
      <List
        title="From the blog"
        label="blog.duyet.net"
        href={BLOG}
        items={posts.map((post) => ({ ...post, href: `${BLOG}${post.slug}` }))}
      />
      <List
        title="Notes"
        label="All notes"
        href={`${BLOG}/notes/`}
        items={notes.map((note) => ({
          ...note,
          href: `${BLOG}/note/${note.id}/`,
        }))}
      />
    </>
  );
}
