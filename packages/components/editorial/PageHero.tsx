import type { ReactNode } from "react";
import { WordArt } from "../art/ArtCanvas";
import type { ArtWord } from "../art/arts";
import { tw } from "./tw";

/**
 * Shared page header: title, lead, mono meta. Index pages pass `word` to open
 * with it cut out of the art instead of a plain title.
 */
export function PageHero({
  eyebrow,
  title,
  word,
  lead,
  meta,
  children,
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  word?: ArtWord;
  lead?: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className={`${tw.wrap} ${word ? "pt-10 sm:pt-16" : "pt-12"}`}>
      {eyebrow ? <p className={tw.eyebrow}>{eyebrow}</p> : null}
      <h1 className={tw.pageTitle}>{word ? <WordArt word={word} /> : title}</h1>
      {lead ? (
        <p className={`${tw.lead} ${word ? "mt-4" : ""}`}>{lead}</p>
      ) : null}
      {children}
      {meta ? <div className={tw.heroMeta}>{meta}</div> : null}
    </header>
  );
}
