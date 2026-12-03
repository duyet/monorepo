import { PageHero } from "@duyet/components/editorial/PageHero";
import { Row } from "@duyet/components/editorial/Row";
import { dateFormat, distanceToNow } from "@duyet/libs/date";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, type ReactElement } from "react";
import { getShortforms } from "@/lib/shortforms";
import type { Shortform } from "@/lib/shortforms";
import { buildListHead } from "@/lib/head";
import { tw } from "@/lib/tw";

export const Route = createFileRoute("/notes")({
  head: () =>
    buildListHead({
      title: "Quick Notes",
      description: "Short-form thoughts and updates.",
      path: "/notes",
    }),
  loader: () => {
    const shortforms = getShortforms();
    return { shortforms };
  },
  component: NotesPage,
});

function NotesPage(): ReactElement {
  const { shortforms } = Route.useLoaderData() as { shortforms: Shortform[] };
  const years = new Set(
    shortforms.map((note) => new Date(note.date).getFullYear())
  );

  return (
    <div className="pb-[clamp(2.5rem,5vw,4rem)]">
      <PageHero
        title="Quick Notes"
        lead="A stream of short-form updates, software learnings, code snippets, and daily thoughts."
      />

      <div className={`${tw.wrap} pt-[clamp(1.5rem,3vw,2rem)]`}>
        {shortforms.length === 0 ? (
          <p className="py-20 text-center text-sm text-[var(--rd-text-3)]">
            No notes log found.
          </p>
        ) : (
          <ul className="m-0 grid list-none gap-x-14 gap-y-0 p-0 md:grid-cols-2">
            {shortforms.map((note, index) => {
              const year = new Date(note.date).getFullYear();
              const newYear =
                years.size > 1 &&
                (index === 0 ||
                  new Date(shortforms[index - 1].date).getFullYear() !== year);
              return (
                <Fragment key={note.id}>
                  {newYear ? (
                    <li className="md:col-span-2">
                      <div
                        aria-hidden="true"
                        className={`${tw.tickRule} mb-3 mt-4`}
                      />
                      <p className={tw.eyebrow}>{year}</p>
                    </li>
                  ) : null}
                  <li>
                    <Link
                      to="/note/$id/"
                      params={{ id: note.id }}
                      className={`${tw.row} grid-cols-1`}
                    >
                      <Row
                        layout="stacked"
                        lead={
                          <time
                            dateTime={new Date(note.date).toISOString()}
                            title={distanceToNow(note.date)}
                          >
                            {dateFormat(note.date, "MMM d, yyyy")}
                          </time>
                        }
                        title={note.title ?? "Note"}
                        desc={note.excerpt}
                      />
                    </Link>
                  </li>
                </Fragment>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
