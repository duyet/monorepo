import { GLYPH_NAMES, Glyph } from "@duyet/components/art/Glyph";
import {
  BlockText,
  block,
  type Span,
  toneAt,
} from "@duyet/components/editorial/Block";
import { dateFormat, distanceToNow } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import type { Shortform } from "@/lib/shortforms";

/** One note as a colored card. Wide cards also show how the note starts. */
export function NoteBlock({
  note,
  index,
  span,
}: {
  note: Shortform;
  /** Place in the list: sets the color and the drawing. */
  index: number;
  span: Span;
}) {
  const wide = span >= 4;
  return (
    <Link
      {...block({ tone: toneAt(index), span, className: "sm:p-6" })}
      to="/note/$id/"
      params={{ id: note.id }}
    >
      <span className="flex items-start justify-between gap-4">
        <Glyph
          name={GLYPH_NAMES[(index + 1) % GLYPH_NAMES.length]}
          seed={index}
          n={60}
          className={span === 6 ? "size-24" : "size-14"}
        />
        <time
          dateTime={new Date(note.date).toISOString()}
          title={distanceToNow(note.date)}
          className="font-mono text-[0.75rem] text-[var(--rd-text-3)]"
        >
          {dateFormat(note.date, "dd MMM")}
        </time>
      </span>
      <BlockText
        size={span === 6 ? "lg" : wide ? "md" : "sm"}
        title={note.title || note.excerpt}
        note={
          wide && note.title && note.excerpt !== note.title ? (
            <span className="line-clamp-2">{note.excerpt}</span>
          ) : undefined
        }
      />
    </Link>
  );
}
