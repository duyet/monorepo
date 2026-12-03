import type { ReactNode } from "react";
import { type DotFieldSize, DotField, type DotFieldVariant } from "./DotField";
import { tw } from "./tw";

/** Shared page header: eyebrow, serif title, lead, mono meta, then the dot-field art and a tick rule. */
export function PageHero({
  eyebrow,
  title,
  size = "page",
  lead,
  meta,
  aside,
  art = { variant: "horizon" },
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  size?: "display" | "page";
  lead?: ReactNode;
  meta?: ReactNode;
  aside?: ReactNode;
  art?: { variant: DotFieldVariant; size?: DotFieldSize } | false;
  children?: ReactNode;
}) {
  return (
    <header className="pt-[clamp(2rem,5vw,3.5rem)]">
      <div
        className={`${tw.wrap} relative grid items-start gap-x-[clamp(2rem,5vw,4rem)] gap-y-6 ${aside ? "min-[800px]:grid-cols-[minmax(0,1fr)_auto]" : ""}`}
      >
        <div className="min-w-0 max-w-[46rem]">
          {eyebrow ? <p className={tw.eyebrow}>{eyebrow}</p> : null}
          <h1 className={size === "display" ? tw.display : tw.pageTitle}>
            {title}
          </h1>
          {lead ? <p className={tw.lead}>{lead}</p> : null}
          {children}
          {meta ? <div className={tw.heroMeta}>{meta}</div> : null}
        </div>
        {aside}
      </div>
      {art ? (
        <DotField
          {...art}
          className={art.variant === "horizon" ? "mt-3 lg:mt-0" : "mt-3"}
        />
      ) : (
        <div className="h-[clamp(1.5rem,3vw,2.5rem)]" />
      )}
      <div className={tw.wrap}>
        <div aria-hidden="true" className={tw.tickRule} />
      </div>
    </header>
  );
}
