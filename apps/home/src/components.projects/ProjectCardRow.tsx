import type { AppItem } from "../data/projects";
import { tw } from "../lib/tw";
import { listingPath } from "./filter-utils";
import { ProjectLogo, ProjectThumb } from "./ProjectThumb";
import { isExternalHref, projectHref } from "./project-href";

export function ProjectCardRow({ item }: { item: AppItem }) {
  const href = projectHref(item);
  const external = isExternalHref(href);
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="group block min-w-0 text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]"
    >
      <ProjectThumb item={item} className="aspect-[5/3]" />
      <span className="mt-3 flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-1.5">
          <ProjectLogo item={item} className="size-3.5" />
          <span className="truncate text-[0.9375rem] leading-[1.4] font-medium text-[var(--rd-text)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
            {listingPath(item)}
          </span>
        </span>
        <span className={tw.rowMeta}>
          {item.domain?.split("/")[0] ?? item.host}
        </span>
      </span>
      <span className="mt-1 line-clamp-2 text-[0.875rem] leading-[1.55] text-[var(--rd-text-2)]">
        {item.description}
      </span>
    </a>
  );
}
