import { useEffect, useRef, useState } from "react";
import { type TitleLetter, titleLetters } from "../lib/title-letters";
import { loadArt } from "./CodeArt";

const WORD = titleLetters();

/** The site name, one engine drawing inside each letter. */
export function LetterTitle() {
  return (
    <h1 className="m-0 flex items-end font-semibold leading-none tracking-[-0.045em] text-[clamp(1.85rem,4.2vw,2.55rem)] text-foreground">
      {WORD.map((letter, index) => (
        <Letter key={`${letter.char}-${index}`} letter={letter} />
      ))}
    </h1>
  );
}

function Letter({ letter }: { letter: TitleLetter }) {
  const host = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = host.current;
    const el = canvas.current;
    if (!node || !el) return;
    let dead = false;
    let raf = 0;
    let sized = "";
    let time = 4;
    let last = 0;
    let shown = false;
    let made: {
      frame: (ctx: CanvasRenderingContext2D, t?: number) => void;
    } | null = null;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    const stop = () => {
      dead = true;
      cancelAnimationFrame(raf);
    };

    loadArt()
      .then(async (art) => {
        if (dead) return;
        await document.fonts?.ready;
        if (dead) return;
        const tick = (now: number) => {
          if (dead) return;
          raf = requestAnimationFrame(tick);
          const w = node.clientWidth;
          const h = node.clientHeight;
          if (!w || !h) return;
          const key = `${w}x${h}`;
          const k = Math.min(window.devicePixelRatio || 1, 2);
          if (sized !== key) {
            sized = key;
            el.width = Math.round(w * k);
            el.height = Math.round(h * k);
            made = art.create({
              pattern: letter.family,
              variant: letter.variant,
              seed: letter.seed,
              grain: 0.4,
              w,
              h,
            });
          }
          const ctx = el.getContext("2d");
          if (!ctx || !made) return;
          if (!calm.matches && document.visibilityState === "visible") {
            const gap = last ? now - last : 0;
            if (!last || gap > 32) {
              if (last) time += Math.min(gap, 250) / 1000;
              last = now;
            }
          }
          ctx.setTransform(k, 0, 0, k, 0, 0);
          ctx.clearRect(0, 0, w, h);
          made.frame(ctx, time);
          const css = getComputedStyle(node);
          ctx.globalCompositeOperation = "destination-in";
          ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
          const box = ctx.measureText(letter.char);
          const ascent =
            box.fontBoundingBoxAscent || box.actualBoundingBoxAscent;
          const descent =
            box.fontBoundingBoxDescent || box.actualBoundingBoxDescent;
          ctx.fillStyle = "#000";
          ctx.fillText(letter.char, 0, (h - ascent - descent) / 2 + ascent);
          ctx.globalCompositeOperation = "source-over";
          if (!shown) {
            shown = true;
            setReady(true);
          }
        };
        raf = requestAnimationFrame(tick);
      })
      .catch(() => {
        /* The letter stays as plain type. */
      });

    return stop;
  }, [letter]);

  return (
    <span ref={host} className="relative inline-block">
      <span className={ready ? "text-transparent" : undefined}>
        {letter.char}
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        <canvas ref={canvas} className="block h-full w-full" />
      </span>
    </span>
  );
}
