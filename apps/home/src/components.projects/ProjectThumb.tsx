import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { cn } from "@duyet/libs/utils";
import { PROJECT_ART } from "../data/project-art";
import type { AppItem } from "../data/projects";

/** The project's own logo on art in the project's own colors. */
export function ProjectThumb({
  item,
  small = false,
  className,
}: {
  item: AppItem;
  /** For list rows: a still picture, drawn with more of the pattern in it. */
  small?: boolean;
  className?: string;
}) {
  const { logo, plate, art } = PROJECT_ART[item.name];
  return (
    <ArtCanvas
      art={art}
      play={small ? "never" : "hover"}
      zoom={small ? 2 : 1}
      className={className}
    >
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
          loading="lazy"
          className="block size-full object-contain"
        />
      </span>
    </ArtCanvas>
  );
}
