import { useCallback, useEffect, useRef, useState } from "react";
import type { ArtLayer } from "../lib/code-mix";

export interface ArtModule {
  draw: (
    canvas: HTMLCanvasElement,
    options: Record<string, unknown>
  ) => () => void;
  create: (options: {
    pattern: string;
    variant?: string;
    palette?: string;
    seed?: number;
    grain?: number;
    w: number;
    h: number;
  }) => { frame: (ctx: CanvasRenderingContext2D, t?: number) => void };
}

let artModule: Promise<ArtModule> | null = null;

/**
 * The seeded canvas engine is vendored as a plain ES module in public/art, so
 * it stays framework-free and is only fetched when a card is on screen.
 * Bump the version whenever the engine changes: the file's URL is stable.
 */
const ART_URL = "/art/art-patterns.js?v=6";

/** Film grain on a finished drawing. Lower layers stay quieter. */
export const GRAIN = 0.55;
const UNDER_GRAIN = 0.15;

export function loadArt(): Promise<ArtModule> {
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
  animate = true,
  className,
  onError,
}: {
  pattern: string;
  variant?: string;
  /** A palette name, or a palette object built from an image's colors. */
  palette?: string | Record<string, unknown>;
  seed: number;
  grain: number;
  animate?: boolean;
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
          animate,
        });
      })
      .catch(() => {
        if (alive) onError?.();
      });
    return () => {
      alive = false;
      stop?.();
    };
  }, [pattern, variant, palette, seed, grain, animate, onError]);

  return (
    <span aria-hidden="true" className={className ?? "block h-full w-full"}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </span>
  );
}

/** Draw only while the card is near the viewport. The code view mounts hundreds. */
function useNearScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry?.isIntersecting ?? false),
      { rootMargin: "280px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, near] as const;
}

/** Stacked drawings. The parent has to be relative and sized. */
export function CodeStack({
  layers,
  animate = true,
  onError,
}: {
  layers: readonly ArtLayer[];
  animate?: boolean;
  onError?: () => void;
}) {
  return (
    <span className="relative block h-full w-full">
      {layers.map((layer, index) => (
        <span
          key={`${layer.family}-${layer.variant}-${layer.seed}-${index}`}
          className="absolute inset-0"
          style={{ opacity: layer.opacity, mixBlendMode: layer.blend }}
        >
          <CodeCanvas
            pattern={layer.family}
            variant={layer.variant}
            palette={layer.palette}
            seed={layer.seed}
            grain={index === layers.length - 1 ? GRAIN : UNDER_GRAIN}
            animate={animate}
            onError={onError}
          />
        </span>
      ))}
    </span>
  );
}

export function CodeArt({
  pattern,
  variant,
  seed,
  grain = GRAIN,
  label,
  aspect = "aspect-[4/5]",
  palette,
  layers,
  animate = true,
  onOpen,
  captionHref,
  tags,
  about,
}: {
  pattern?: string;
  variant?: string;
  seed: number;
  grain?: number;
  label: string;
  /** Tailwind aspect class; varies the card's height in the masonry. */
  aspect?: string;
  palette?: string | Record<string, unknown>;
  layers?: readonly ArtLayer[];
  animate?: boolean;
  /** When set, the drawing is a button that opens the lightbox. */
  onOpen?: () => void;
  /** Caption link, used for Anthropic (the site, not the source image). */
  captionHref?: string;
  /** Short names for what the drawing is. */
  tags?: readonly string[];
  /** One sentence. A stack says both things happen in the same picture. */
  about?: string;
}) {
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  const [frameRef, near] = useNearScreen();
  const stacked = layers !== undefined && layers.length > 0;

  const frame = (
    <div
      ref={frameRef}
      className={`relative ${aspect} overflow-hidden bg-muted`}
    >
      {near && stacked ? (
        <CodeStack layers={layers} animate={animate} onError={fail} />
      ) : near && pattern ? (
        <CodeCanvas
          pattern={pattern}
          variant={variant}
          seed={seed}
          grain={grain}
          palette={palette}
          animate={animate}
          onError={fail}
        />
      ) : null}
      {failed && (
        <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-muted-foreground">
          Art unavailable
        </span>
      )}
    </div>
  );

  return (
    <figure className="mb-1 min-w-0 break-inside-avoid">
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          aria-label={label}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {frame}
        </button>
      ) : (
        frame
      )}
      <figcaption className="mt-1 px-0.5 text-[11px]">
        <span className="flex items-baseline justify-between gap-2">
          {captionHref ? (
            <a
              href={captionHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:underline"
            >
              {label}
            </a>
          ) : (
            <span>{label}</span>
          )}
          <span className="font-mono text-[10px] text-muted-foreground">
            seed {seed}
          </span>
        </span>
        {tags && tags.length > 0 ? (
          <span className="mt-1 flex flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </span>
        ) : null}
        {about ? (
          <p className="mt-1 line-clamp-3 text-[11px] leading-snug text-muted-foreground">
            {about}
          </p>
        ) : null}
      </figcaption>
    </figure>
  );
}
