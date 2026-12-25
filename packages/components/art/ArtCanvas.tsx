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
import { type ArtSpec, type ArtWord, baseOf, hashOf, WORD_ARTS } from "./arts";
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
        await live.turn();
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

const keyOf = (art: ArtSpec) => JSON.stringify(art);

interface ArtCanvasProps {
  art: ArtSpec;
  /**
   * picture: the plain rectangle. band: comes in through a dot screen at the
   * top. text: drawn in characters.
   */
  look?: "picture" | "band" | "text";
  play?: Play;
  /** Draws a picture this many times larger than shown, for thumbnails. */
  zoom?: number;
  /** A ready picture of the same art, shown until the canvas has drawn. */
  still?: string;
  className?: string;
  children?: ReactNode;
}

/** A piece of the site's art. Decorative, so screen readers skip it. */
export function ArtCanvas({
  art,
  look = "picture",
  play = "always",
  zoom = 1,
  still,
  className,
  children,
}: ArtCanvasProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);
  useLive(
    box,
    canvas,
    (live) => {
      if (look === "band") return live.band(art);
      return look === "text" ? live.characters(art) : live.full(art, zoom);
    },
    {
      play,
      every: look === "text" ? 80 : 33,
      onReady: () => setDrawn(true),
    },
    `${look}/${play}/${zoom}/${keyOf(art)}`
  );
  return (
    <div
      ref={box}
      data-slot="art"
      className={cn("relative overflow-hidden", className)}
      style={look === "picture" ? { backgroundColor: baseOf(art) } : undefined}
    >
      {still ? (
        <img
          src={still}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      <span aria-hidden="true" className="absolute inset-0">
        <canvas
          ref={canvas}
          className={cn(
            "block max-w-none transition-opacity duration-500 motion-reduce:transition-none",
            !drawn && "opacity-0"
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
          style={ready ? undefined : { color: baseOf(art) }}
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

/**
 * Anthropic's headlines are a compact serif, not a billboard. Each letter is
 * cut from its own picture so the word is a row of art, not one texture.
 */
const LETTER =
  '"Iowan Old Style", Palatino, "Palatino Linotype", Georgia, serif';

function LetterArt({
  char,
  art,
  size,
}: {
  char: string;
  art: ArtSpec;
  size: string;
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
      if (!source) throw new Error("LetterArt is not mounted");
      const css = getComputedStyle(source);
      await document.fonts.load(`${css.fontWeight} 32px ${css.fontFamily}`);
      return (w, h) => live.pixels(art, 2, live.letters(source, 2))(w, h);
    },
    { every: 80, onReady: () => setReady(true) },
    `${char}/${keyOf(art)}`
  );
  return (
    <span
      ref={box}
      data-slot="letter-art"
      className="relative block overflow-hidden font-medium whitespace-nowrap"
      style={{ fontFamily: LETTER, fontSize: size, lineHeight: 1 }}
    >
      <span
        ref={word}
        className={cn("block", ready && "text-transparent")}
        style={ready ? undefined : { color: baseOf(art) }}
      >
        {char}
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        <canvas
          ref={canvas}
          className="block max-w-none [image-rendering:pixelated]"
        />
      </span>
    </span>
  );
}

/** The word that opens a page: one generated letter at a time. */
export function WordArt({
  word,
  className,
  size = "2rem",
}: {
  word: ArtWord;
  className?: string;
  size?: string;
}) {
  const base = WORD_ARTS[word];
  return (
    <span className={cn("inline-flex items-end gap-[0.12em]", className)}>
      {Array.from(word).map((char, index) =>
        char === " " ? (
          <span key={`${word}-${index}`} className="inline-block w-[0.35em]">
            {" "}
          </span>
        ) : (
          <LetterArt
            key={`${word}-${index}`}
            char={char}
            size={size}
            art={{
              ...base,
              seed: hashOf(`${word}:${char}:${index}`) % 100_000,
            }}
          />
        )
      )}
    </span>
  );
}
