import { cn } from "@duyet/libs/utils";
import type { CSSProperties } from "react";

/**
 * The site's background art: three sparse layers of pixels drifting at
 * different speeds behind every page. Pure CSS, so it is in the prerendered
 * HTML and costs no script. The pixel tiles are the --rd-art-* tokens in
 * styles.css. Each layer is one tile larger than the viewport and slides by
 * exactly one tile, which makes the loop seamless. The mask on the root fades
 * the pixels in the middle of the page, where the text is.
 */
const LAYERS = [
  { art: "--rd-art-far", tile: 720, seconds: 220, tone: "bg-[var(--rd-art-ink)]" },
  { art: "--rd-art-near", tile: 960, seconds: 160, tone: "bg-[var(--rd-art-ink)]" },
  { art: "--rd-art-spark", tile: 1280, seconds: 190, tone: "bg-[var(--rd-accent)]" },
];

export function ArtBackground() {
  return (
    <div
      aria-hidden="true"
      data-slot="art-background"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(90deg,#000,rgb(0_0_0/0.35)_22%,rgb(0_0_0/0.35)_78%,#000)] print:hidden"
    >
      {LAYERS.map(({ art, tile, seconds, tone }) => (
        <div
          key={art}
          className={cn(
            "absolute top-0 left-0 h-[calc(100%+var(--art-tile))] w-[calc(100%+var(--art-tile))] animate-art-drift [mask-repeat:repeat] motion-reduce:animate-none",
            tone
          )}
          style={
            {
              "--art-tile": `${tile}px`,
              maskImage: `var(${art})`,
              maskSize: `${tile}px ${tile}px`,
              animationDuration: `${seconds}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
