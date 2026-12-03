import { Row } from "@duyet/components/editorial/Row";
import { tw } from "../lib/tw";
import type { AppItem } from "../data/projects";
import { listingPath } from "./filter-utils";
import { isExternalHref, projectHref } from "./project-href";

export function ProjectCardRow({ item }: { item: AppItem }) {
  const href = projectHref(item);
  const external = isExternalHref(href);
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`${tw.row} grid-cols-1`}
    >
      <Row
        mono
        layout="stacked"
        title={listingPath(item)}
        desc={item.description}
        meta={item.domain?.split("/")[0] ?? item.host}
      />
    </a>
  );
}
