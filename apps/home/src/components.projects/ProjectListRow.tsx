import { Row } from "@duyet/components/editorial/Row";
import type { AppItem } from "../data/projects";
import { tw } from "../lib/tw";
import { listingPath } from "./filter-utils";
import { ProjectLogo, ProjectThumb } from "./ProjectThumb";
import { isExternalHref, projectHref } from "./project-href";

export function ProjectListRow({ item }: { item: AppItem }) {
  const href = projectHref(item);
  const external = isExternalHref(href);
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`${tw.row} grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 py-1.5`}
    >
      <ProjectThumb item={item} small className="h-12 w-[4.5rem]" />
      <Row
        title={
          <span className="inline-flex min-w-0 items-center gap-1.5 align-middle">
            <ProjectLogo item={item} className="size-3.5" />
            <span className="min-w-0 truncate">{listingPath(item)}</span>
          </span>
        }
        desc={item.description}
        meta={item.domain?.split("/")[0] ?? item.host}
      />
    </a>
  );
}
