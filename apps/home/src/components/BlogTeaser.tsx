import { Reveal } from "@duyet/components";
import { Row } from "@duyet/components/editorial/Row";
import { Split } from "@duyet/components/editorial/Split";
import { tw } from "../lib/tw";

const BLOG = "https://blog.duyet.net";

interface Entry {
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

function Entries({
  title,
  more,
  entries,
}: {
  title: string;
  more: { label: string; href: string };
  entries: Entry[];
}) {
  return (
    <section className={tw.section}>
      <Reveal>
        <Split
          rail={
            <div className={tw.secHead}>
              <h2 className={tw.secTitle}>{title}</h2>
              <a
                href={more.href}
                target="_blank"
                rel="noreferrer"
                className={tw.link}
              >
                {more.label} <span aria-hidden="true">→</span>
              </a>
            </div>
          }
        >
          {entries.map((entry) => (
            <a
              key={entry.href}
              href={entry.href}
              target="_blank"
              rel="noreferrer"
              className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
            >
              <Row title={entry.title} meta={shortDate(entry.date)} />
            </a>
          ))}
        </Split>
      </Reveal>
    </section>
  );
}

export function BlogTeaser({ posts, notes }: BlogTeaserProps) {
  return (
    <>
      <Entries
        title="From the blog"
        more={{ label: "blog.duyet.net", href: BLOG }}
        entries={posts.map((p) => ({ ...p, href: `${BLOG}${p.slug}` }))}
      />
      <Entries
        title="Notes"
        more={{ label: "All notes", href: `${BLOG}/notes/` }}
        entries={notes.map((n) => ({ ...n, href: `${BLOG}/note/${n.id}/` }))}
      />
    </>
  );
}
