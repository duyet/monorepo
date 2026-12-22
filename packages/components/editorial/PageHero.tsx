import type { ReactNode } from "react";
import { tw } from "./tw";

/** Shared page header: title, lead, mono meta. */
export function PageHero({
  eyebrow,
  title,
  lead,
  meta,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className={`${tw.wrap} pt-12`}>
      {eyebrow ? <p className={tw.eyebrow}>{eyebrow}</p> : null}
      <h1 className={tw.pageTitle}>{title}</h1>
      {lead ? <p className={tw.lead}>{lead}</p> : null}
      {children}
      {meta ? <div className={tw.heroMeta}>{meta}</div> : null}
    </header>
  );
}
