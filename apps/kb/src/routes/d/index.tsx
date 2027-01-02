import { tw } from "@duyet/components/editorial/tw";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import type { ReactElement } from "react";
import { getAllInbox } from "../../../lib/content";
import { SITE_OG_IMAGE, siteUrl } from "../../../lib/site";

const DAILY_TITLE = "Daily";
const DAILY_DESCRIPTION = "Daily inbox notes, newest first.";

export const Route = createFileRoute("/d/")({
  loader: () => {
    const notes = [...getAllInbox()].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return { notes };
  },
  head: () => ({
    meta: [
      { title: `${DAILY_TITLE} | Knowledge Base | duyet.net` },
      { name: "description", content: DAILY_DESCRIPTION },
      ...ogMeta({
        url: siteUrl("/d"),
        title: `${DAILY_TITLE} | Knowledge Base`,
        description: DAILY_DESCRIPTION,
        image: SITE_OG_IMAGE,
        imageAlt: `${DAILY_TITLE} | Knowledge Base`,
      }),
    ],
    links: [{ rel: "canonical", href: siteUrl("/d") }],
  }),
  component: DailyIndexPage,
});

function DailyIndexPage(): ReactElement {
  const { notes } = Route.useLoaderData();

  return (
    <main className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-12">
      <div className="mb-10">
        <p className="text-[0.8125rem] text-muted-foreground mb-1">
          <Link to="/" className="hover:text-foreground transition-colors">
            KB
          </Link>{" "}
          / Daily
        </p>
        <h1 className={`${tw.pageTitle} !mb-2`}>Daily</h1>
        <p className="text-muted-foreground text-sm">
          {notes.length} inbox notes.
        </p>
      </div>

      <ul className="space-y-2 pl-4 border-l border-border">
        {notes.map((note) => (
          <li key={note.slug} className="flex items-center gap-2">
            <CalendarDays className="size-3.5 text-muted-foreground" />
            <Link
              to="/d/$date"
              params={{ date: note.date }}
              className="text-sm hover:underline underline-offset-4"
            >
              {note.title || note.date}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
