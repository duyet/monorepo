import { hashOf } from "@duyet/components/art/arts";
import { GLYPH_NAMES, Glyph } from "@duyet/components/art/Glyph";
import { block, toneAt, toneStyle } from "@duyet/components/editorial/Block";
import type { AppItem } from "../data/projects";
import { listingPath } from "./filter-utils";
import { isExternalHref, projectHref } from "./project-href";

export function ProjectCardRow({ item }: { item: AppItem }) {
  const href = projectHref(item);
  const external = isExternalHref(href);
  const seed = hashOf(item.name);
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      {...block({
        className: "min-h-0 flex-row items-start justify-start gap-4 p-4",
      })}
    >
      <span className="size-14 shrink-0 p-2" style={toneStyle(toneAt(seed))}>
        <Glyph
          name={GLYPH_NAMES[seed % GLYPH_NAMES.length]}
          seed={seed % 97}
          n={24}
          className="block size-full"
        />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[0.9375rem] leading-[1.4] font-medium text-[var(--rd-text)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
          {listingPath(item)}
        </span>
        <span className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-[1.5] text-[var(--rd-text-3)]">
          {item.description}
        </span>
      </span>
    </a>
  );
}
