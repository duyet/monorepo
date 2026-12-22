import { Row } from "@duyet/components/editorial/Row";
import type { AppItem } from "../data/projects";
import { tw } from "../lib/tw";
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
      className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
    >
      <Row
        title={listingPath(item)}
        desc={item.description}
        meta={item.domain?.split("/")[0] ?? item.host}
      />
    </a>
  );
}
