import { useEffect, useRef } from "react";
import { draw } from "./atelier-engine";

/** Anthropic-style paper: tiles, an engraved dial, printed dots, or a ruled grid. */
export function AtelierMark({
  variant,
  palette = "Clay",
  seed = 7,
  className,
  label,
}: {
  variant: "collage" | "astrolabe" | "dots" | "grid";
  palette?: "Clay" | "Sage" | "Slate";
  seed?: number;
  className?: string;
  /** What this drawing is, in the words of the section beside it. */
  label?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    return draw(node, {
      pattern: "atelier",
      variant,
      palette,
      seed,
      grain: 0.28,
      animate: true,
    });
  }, [variant, palette, seed]);

  return (
    <figure className="m-0 flex h-full min-h-0 flex-col">
      <span
        aria-hidden="true"
        className={`block min-h-0 flex-1 ${className ?? ""}`}
      >
        <canvas ref={canvas} className="block h-full w-full" />
      </span>
      {label ? (
        <figcaption className="mt-1.5 text-[0.75rem] leading-[1.4] text-[var(--rd-text-3)]">
          {label}
        </figcaption>
      ) : null}
    </figure>
  );
}
