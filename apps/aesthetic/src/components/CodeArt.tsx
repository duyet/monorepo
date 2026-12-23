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
 * Bump the version whenever the engine changes: the file's URL is stable.
 */
const ART_URL = "/art/art-patterns.js?v=4";

function loadArt(): Promise<ArtModule> {
  if (!artModule) {
    artModule = import(/* @vite-ignore */ ART_URL) as Promise<ArtModule>;
    artModule.catch(() => {
      artModule = null;
    });
  }
  return artModule;
}

/** A bare seeded canvas, sized by its parent. */
export function CodeCanvas({
  pattern,
  variant,
  palette,
  seed,
  grain,
  className,
  onError,
}: {
  pattern: string;
  variant?: string;
  /** A palette name, or a palette object built from an image's colors. */
  palette?: string | Record<string, unknown>;
  seed: number;
  grain: number;
  className?: string;
  onError?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stop: (() => void) | undefined;
    let alive = true;
    loadArt()
      .then((art) => {
        if (!alive) return;
        stop = art.draw(canvas, {
          pattern,
          variant,
          palette,
          seed,
          grain,
          animate: true,
        });
      })
      .catch(() => {
        if (alive) onError?.();
      });
    return () => {
      alive = false;
      stop?.();
    };
  }, [pattern, variant, palette, seed, grain, onError]);

  return (
    <span aria-hidden="true" className={className ?? "block h-full w-full"}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </span>
  );
}

export function CodeArt({
  pattern,
  seed,
  grain,
  label,
  aspect = "aspect-[4/5]",
  palette,
}: {
  pattern: string;
  seed: number;
  grain: number;
  label: string;
  /** Tailwind aspect class; varies the card's height in the masonry. */
  aspect?: string;
  palette?: string | Record<string, unknown>;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="mb-1 min-w-0 break-inside-avoid">
      <div className={`relative ${aspect} overflow-hidden bg-muted`}>
        <CodeCanvas
          pattern={pattern}
          seed={seed}
          grain={grain}
          palette={palette}
          onError={() => setFailed(true)}
        />
        {failed && (
          <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-muted-foreground">
            Art unavailable
          </span>
        )}
      </div>
      <figcaption className="mt-1 flex items-baseline justify-between gap-2 px-0.5 text-[11px]">
        <span>{label}</span>
        <span className="font-mono text-[10px] text-muted-foreground">
          seed {seed}
        </span>
      </figcaption>
    </figure>
  );
}
