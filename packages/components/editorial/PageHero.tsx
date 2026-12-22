import type { ReactNode } from "react";
import { tw } from "./tw";

/** Shared page header: title, lead, mono meta, closed by a hairline. */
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
    <header className={`${tw.wrap} pt-[clamp(2.5rem,6vw,4.5rem)]`}>
      <div className="border-b border-[var(--rd-line)] pb-8">
        {eyebrow ? <p className={tw.eyebrow}>{eyebrow}</p> : null}
        <h1 className={tw.pageTitle}>{title}</h1>
        {lead ? <p className={tw.lead}>{lead}</p> : null}
        {children}
        {meta ? <div className={tw.heroMeta}>{meta}</div> : null}
      </div>
    </header>
  );
}
