"use client";

import { cn } from "@duyet/libs/utils";
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { type ArtSpec, type ArtWord, BASE_COLOR, WORD_ARTS } from "./arts";
import type { Build, Play, RunOptions } from "./live";

type Live = typeof import("./live");

/** Loads the engine when `box` comes near the viewport, then runs `scene`. */
function useLive(
  box: RefObject<HTMLElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
  scene: (live: Live) => Build | Promise<Build>,
  options: Omit<RunOptions, "hover">,
  key: string
): void {
  const latest = useRef({ scene, options });
  latest.current = { scene, options };

  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` names the picture; scene and options are read when it changes.
  useEffect(() => {
    const host = box.current;
    const target = canvas.current;
    if (!host || !target || typeof IntersectionObserver === "undefined") return;
    let stop: (() => void) | undefined;
    let gone = false;
    const near = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        const live = await import("./live");
        const build = await latest.current.scene(live);
        if (gone) return;
        stop = live.run(target, host, build, {
          ...latest.current.options,
          hover: host.closest("a, button, [data-art-hover]"),
        });
      },
      { rootMargin: "300px" }
    );
    near.observe(host);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
    };
  }, [box, canvas, key]);
}

const keyOf = (art: ArtSpec) =>
  `${art.pattern}/${art.variant}/${art.palette}/${art.seed}`;

interface ArtCanvasProps {
  art: ArtSpec;
  /**
   * picture: full resolution. band: square pixels that dissolve into the page
   * at the top. text: drawn in characters.
   */
  look?: "picture" | "band" | "text";
  play?: Play;
  className?: string;
  children?: ReactNode;
}

/** A piece of the site's art. Decorative, so screen readers skip it. */
export function ArtCanvas({
  art,
  look = "picture",
  play = "always",
  className,
  children,
}: ArtCanvasProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useLive(
    box,
    canvas,
    (live) => {
      if (look === "band") return live.pixels(art, 3, live.fadeIn(0.46));
      return look === "text" ? live.characters(art) : live.full(art);
    },
    { play, every: look === "picture" ? 33 : 80 },
    `${look}/${play}/${keyOf(art)}`
  );
  return (
    <div
      ref={box}
      data-slot="art"
      className={cn("relative overflow-hidden", className)}
      style={
        look === "picture"
          ? { backgroundColor: BASE_COLOR[art.palette] }
          : undefined
      }
    >
      <span aria-hidden="true" className="absolute inset-0">
        <canvas
          ref={canvas}
          className={cn(
            "block max-w-none",
            look === "band" && "[image-rendering:pixelated]"
          )}
        />
      </span>
      {children}
    </div>
  );
}

/**
 * A big word cut out of the art. The word is real text underneath, so it is
 * there for search engines, screen readers and pages without scripts.
 */
export function TextArt({
  children,
  art,
  className,
}: {
  children: string;
  art: ArtSpec;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useLive(
    box,
    canvas,
    async (live) => {
      const source = word.current;
      if (!source) throw new Error("TextArt is not mounted");
      const css = getComputedStyle(source);
      await document.fonts.load(`${css.fontWeight} 80px ${css.fontFamily}`);
      return (w, h) => live.pixels(art, 3, live.letters(source, 3))(w, h);
    },
    { every: 80, onReady: () => setReady(true) },
    `${children}/${keyOf(art)}`
  );
  return (
    <span className={cn("block [container-type:inline-size]", className)}>
      <span
        ref={box}
        data-slot="text-art"
        className="relative block overflow-hidden font-extrabold tracking-[-0.045em] whitespace-nowrap"
        style={
          {
            // Wide words shrink to fit the column; short ones stop at 190px.
            fontSize: `min(190px, ${Math.round(100 / (children.length * 0.6))}cqi)`,
            lineHeight: 1.16,
          } as CSSProperties
        }
      >
        <span
          ref={word}
          className={cn("block", ready && "text-transparent")}
          style={ready ? undefined : { color: BASE_COLOR[art.palette] }}
        >
          {children}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <canvas
            ref={canvas}
            className="block max-w-none [image-rendering:pixelated]"
          />
        </span>
      </span>
    </span>
  );
}

/** The big word that opens a page, always in the same art. */
export function WordArt({
  word,
  className,
}: {
  word: ArtWord;
  className?: string;
}) {
  return (
    <TextArt art={WORD_ARTS[word]} className={className}>
      {word}
    </TextArt>
  );
}

/** Loose pixels in the page margins, drifting in the colors of `colors`. */
export function Mist({
  colors,
  className,
}: {
  colors: readonly string[];
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useLive(
    box,
    canvas,
    (live) => live.mist(colors, 760),
    { every: 120 },
    colors.join()
  );
  return (
    <div
      ref={box}
      aria-hidden="true"
      data-slot="art-background"
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden",
        className
      )}
    >
      <canvas
        ref={canvas}
        className="block max-w-none [image-rendering:pixelated]"
      />
    </div>
  );
}
