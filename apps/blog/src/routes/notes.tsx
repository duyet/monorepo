import { Blocks, type Span } from "@duyet/components/editorial/Block";
import { PageHero } from "@duyet/components/editorial/PageHero";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { NoteBlock } from "@/components/home/NoteBlock";
import { buildListHead } from "@/lib/head";
import type { Shortform } from "@/lib/shortforms";
import { getShortforms } from "@/lib/shortforms";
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

/** Rhythm of the wall, in sixths of a row. */
const SPANS: readonly Span[] = [6, 4, 2, 3, 3, 2, 4];

function NotesPage(): ReactElement {
  const { shortforms } = Route.useLoaderData() as { shortforms: Shortform[] };
  const years = [
    ...new Set(shortforms.map((note) => new Date(note.date).getFullYear())),
  ];

  return (
    <div>
      <PageHero
        word="notes"
        lead="Short updates, things I learned, and code snippets."
      />

      <div className={`${tw.wrap} pt-10`}>
        {shortforms.length === 0 ? (
          <p className="py-20 text-center text-sm text-[var(--rd-text-3)]">
            No notes log found.
          </p>
        ) : (
          years.map((year) => (
            <section
              key={year}
              aria-label={`Notes from ${year}`}
              className="mb-12"
            >
              {years.length > 1 ? (
                <h2 className={`${tw.secTitle} mb-3`}>{year}</h2>
              ) : null}
              <Blocks>
                {shortforms
                  .filter((note) => new Date(note.date).getFullYear() === year)
                  .map((note, i) => (
                    <NoteBlock
                      key={note.id}
                      note={note}
                      index={i}
                      span={SPANS[i % SPANS.length]}
                    />
                  ))}
              </Blocks>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
