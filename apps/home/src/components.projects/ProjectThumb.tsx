import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { cn } from "@duyet/libs/utils";
import { PROJECT_ART } from "../data/project-art";
import type { AppItem } from "../data/projects";
import { stillUrl } from "../lib/stills";

/**
 * The project's own logo, inline beside its name. Decorative: the name
 * follows it in the same row.
 */
export function ProjectLogo({
  item,
  className,
}: {
  item: AppItem;
  className?: string;
}) {
  const art = PROJECT_ART[item.name];
  if (!art) return null;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[3px]",
        className
      )}
      style={art.plate ? { backgroundColor: art.plate } : undefined}
    >
      <img
        src={`/logos/${art.logo}`}
        alt=""
        loading="lazy"
        className="block size-full object-contain p-px"
      />
    </span>
  );
}

/** The project's own logo on art in the project's own colors. */
export function ProjectThumb({
  item,
  small = false,
  className,
}: {
  item: AppItem;
  /** For list rows: a ready picture, so a list shows without a delay. */
  small?: boolean;
  className?: string;
}) {
  const { logo, plate, art } = PROJECT_ART[item.name];
  const mark = (
    <span
      className={cn(
        "absolute top-1/2 left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2",
        small ? "h-7" : "h-[40%]",
        plate && (small ? "p-1" : "p-[4%]")
      )}
      style={{ backgroundColor: plate }}
    >
      <img
        src={`/logos/${logo}`}
        alt=""
        loading={small ? "eager" : "lazy"}
        className="block size-full object-contain"
      />
    </span>
  );
  if (small) {
    return (
      <span
        data-slot="art"
        className={cn("relative block overflow-hidden", className)}
        style={{ backgroundColor: art.base }}
      >
        <img
          src={stillUrl(art, "row")}
          alt=""
          className="block size-full object-cover"
        />
        {mark}
      </span>
    );
  }
  return (
    <ArtCanvas art={art} play="hover" className={className}>
      {mark}
    </ArtCanvas>
  );
}
