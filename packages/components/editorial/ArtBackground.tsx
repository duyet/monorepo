import { cn } from "@duyet/libs/utils";
import type { CSSProperties } from "react";
import { type ArtName, DARK_ART, PATTERNS } from "../art/patterns";

/**
 * Loose pixels in the page margins, in the colors of the footer pattern:
 * three sparse layers drifting at different speeds. Pure CSS, so it is in the
 * prerendered HTML and costs no script. The pixel tiles are the --rd-art-*
 * tokens in styles.css. Each layer is one tile larger than the viewport and
 * slides by exactly one tile, which makes the loop seamless. The mask on the
 * root keeps the page column clear.
 */
const LAYERS = [
  { art: "--rd-art-far", tile: 720, seconds: 220 },
  { art: "--rd-art-near", tile: 960, seconds: 160 },
  { art: "--rd-art-spark", tile: 1280, seconds: 190 },
];

export function ArtBackground({ art = "daisy" }: { art?: ArtName }) {
  return (
    <div
      aria-hidden="true"
      data-slot="art-background"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(90deg,#000,transparent_calc(50%-var(--rd-maxw)/2),transparent_calc(50%+var(--rd-maxw)/2),#000)] print:hidden"
    >
      {LAYERS.map((layer, i) => (
        <div
          key={layer.art}
          className={cn(
            "absolute top-0 left-0 h-[calc(100%+var(--art-tile))] w-[calc(100%+var(--art-tile))] animate-art-drift [mask-repeat:repeat] motion-reduce:animate-none",
            "bg-[var(--art-light)] dark:bg-[var(--art-dark)]"
          )}
          style={
            {
              "--art-tile": `${layer.tile}px`,
              "--art-light": PATTERNS[art].colors[i],
              "--art-dark": PATTERNS[DARK_ART].colors[i],
              maskImage: `var(${layer.art})`,
              maskSize: `${layer.tile}px ${layer.tile}px`,
              animationDuration: `${layer.seconds}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
