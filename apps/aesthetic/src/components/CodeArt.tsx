import { useEffect, useRef, useState } from "react";

interface ArtModule {
  draw: (
    canvas: HTMLCanvasElement,
    options: Record<string, unknown>
  ) => () => void;
}

let artModule: Promise<ArtModule> | null = null;

/**
 * The seeded canvas engine is vendored as a plain ES module in public/art, so
 * it stays framework-free and is only fetched when a card is on screen.
 */
function loadArt(): Promise<ArtModule> {
  if (!artModule) {
    const url = "/art/art-patterns.js";
    artModule = import(/* @vite-ignore */ url) as Promise<ArtModule>;
    artModule.catch(() => {
      artModule = null;
    });
  }
  return artModule;
}

export function CodeArt({
  pattern,
  seed,
  grain,
  label,
}: {
  pattern: string;
  seed: number;
  grain: number;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stop: (() => void) | undefined;
    let alive = true;
    loadArt()
      .then((art) => {
        if (!alive) return;
        stop = art.draw(canvas, { pattern, seed, grain, animate: true });
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
      stop?.();
    };
  }, [pattern, seed, grain]);

  return (
    <figure className="min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full"
        />
        {failed && (
          <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-muted-foreground">
            Art unavailable
          </span>
        )}
      </div>
      <figcaption className="mt-1.5 flex items-baseline justify-between gap-2 text-xs">
        <span>{label}</span>
        <span className="font-mono text-[10px] text-muted-foreground">
          seed {seed}
        </span>
      </figcaption>
    </figure>
  );
}
