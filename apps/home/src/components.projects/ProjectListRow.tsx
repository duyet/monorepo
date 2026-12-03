import { tw } from "../lib/tw";
import { ExternalIcon } from "../components/urls/icons";
import type { AppItem } from "../data/projects";
import { listingPath } from "./filter-utils";
import { isExternalHref, projectHref } from "./project-href";

export function ProjectListRow({ item }: { item: AppItem }) {
  const href = projectHref(item);
  const external = isExternalHref(href);
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`${tw.row} grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[11rem_minmax(0,1fr)_auto]`}
    >
      <span className="truncate font-[family-name:var(--font-mono)] text-[0.8125rem] font-semibold text-[var(--rd-text)] group-hover:text-[var(--rd-accent-ink)]">
        {listingPath(item)}
      </span>
      <span
        className={`${tw.rowDesc} order-last col-span-2 line-clamp-1 sm:order-none sm:col-span-1 sm:truncate`}
      >
        {item.description}
      </span>
      <span className={`${tw.rowMeta} relative`}>
        {item.domain?.split("/")[0] ?? item.host}
        {external ? (
          <ExternalIcon className="absolute top-1/2 -right-3.5 h-3 w-3 -translate-y-1/2 opacity-0 group-hover:opacity-100 max-sm:hidden" />
        ) : null}
      </span>
    </a>
  );
}
