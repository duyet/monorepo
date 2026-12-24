import { useEffect, useRef } from "react";
import { draw } from "./atelier-engine";

/** Anthropic-style paper: tiles, an engraved dial, printed dots, or a ruled grid. */
export function AtelierMark({
  variant,
  palette = "Clay",
  seed = 7,
  className,
}: {
  variant: "collage" | "astrolabe" | "dots" | "grid";
  palette?: "Clay" | "Sage" | "Slate";
  seed?: number;
  className?: string;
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
    <span aria-hidden="true" className={className}>
      <canvas ref={canvas} className="block h-full w-full" />
    </span>
  );
}
