import { cn } from "@duyet/libs/utils";
import type { CSSProperties, ReactNode } from "react";
import { tw } from "./tw";

/**
 * Surfaces of a block. The colors come from the art, and stay the same in dark
 * mode. `ink` is black text, `paper` is white text; plain follows the page.
 */
const TONES = {
  plain: null,
  straw: ["#ecd488", "ink"],
  sky: ["#a9c3dc", "ink"],
  sage: ["#aac79c", "ink"],
  rose: ["#e6aebb", "ink"],
  clay: ["#e99b76", "ink"],
  mint: ["#93c9bd", "ink"],
  night: ["#1f2f57", "paper"],
  pine: ["#1f4d40", "paper"],
  wine: ["#7d2331", "paper"],
} as const;

export type Tone = keyof typeof TONES;

/** Tones in an order where neighbors differ. */
const ORDER: readonly Tone[] = [
  "straw",
  "night",
  "clay",
  "sky",
  "pine",
  "rose",
  "sage",
  "wine",
  "mint",
];

export const toneAt = (index: number): Tone => ORDER[index % ORDER.length];

/** Resets the text tokens too, so everything inside a block stays readable. */
export function toneStyle(tone: Tone): CSSProperties {
  const surface = TONES[tone];
  if (!surface) {
    return { backgroundColor: "var(--rd-surface)", color: "var(--rd-text)" };
  }
  const [backgroundColor, text] = surface;
  const base = text === "ink" ? "10 10 10" : "255 255 255";
  return {
    backgroundColor,
    color: `rgb(${base})`,
    "--rd-text": `rgb(${base})`,
    "--rd-text-2": `rgb(${base} / 0.8)`,
    "--rd-text-3": `rgb(${base} / 0.72)`,
    "--rd-text-4": `rgb(${base} / 0.5)`,
    "--rd-ring": `rgb(${base} / 0.6)`,
  } as CSSProperties;
}

/** Sixths of the row. On a phone, 3 and more fill it and 2 takes half. */
const SPANS = {
  2: "col-span-1 sm:col-span-2",
  3: "col-span-2 sm:col-span-3",
  4: "col-span-2 sm:col-span-4",
  6: "col-span-2 sm:col-span-6",
} as const;

export type Span = keyof typeof SPANS;

/** A wall of blocks of different sizes. */
export function Blocks({
  className,
  children,
  ...rest
}: {
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-flow-row-dense grid-cols-2 gap-3 sm:grid-cols-6",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Props that turn an anchor, router link or div into a block:
 * `<Link {...block({ tone: "sky", span: 3 })} to="/">`.
 */
export function block({
  tone = "plain",
  span = 3,
  className,
}: {
  tone?: Tone;
  span?: Span;
  className?: string;
}): { className: string; style: CSSProperties; "data-slot": string } {
  return {
    "data-slot": "block",
    className: cn(
      "group relative flex min-h-40 min-w-0 flex-col justify-between gap-8 overflow-hidden no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]",
      // Two of the narrow ones share a phone, so they get less.
      span === 2 ? `${tw.cardPadSm} sm:p-6` : tw.cardPad,
      SPANS[span],
      className
    ),
    style: toneStyle(tone),
  };
}

const TITLES = {
  sm: "text-[1rem] leading-[1.35] tracking-[-0.01em]",
  md: "text-[1.375rem] leading-[1.2] tracking-[-0.025em]",
  lg: "text-[2rem] leading-[1.08] tracking-[-0.035em]",
  xl: "text-[clamp(2.75rem,11vw,4.25rem)] leading-[0.95] tracking-[-0.05em]",
} as const;

/** Big text with a small line above or below it. */
export function BlockText({
  title,
  label,
  note,
  size = "md",
  as: Title = "span",
}: {
  title: ReactNode;
  label?: ReactNode;
  note?: ReactNode;
  size?: keyof typeof TITLES;
  as?: "span" | "h2" | "h3";
}) {
  return (
    <span className="block min-w-0">
      {label ? (
        <span className="mb-2 block text-[0.8125rem] leading-[1.4] text-[var(--rd-text-3)]">
          {label}
        </span>
      ) : null}
      <Title
        className={cn(
          "m-0 block font-medium text-[var(--rd-text)] text-balance break-words",
          TITLES[size]
        )}
      >
        {title}
      </Title>
      {note ? (
        <span className="mt-2 block text-[0.8125rem] leading-[1.5] text-[var(--rd-text-2)]">
          {note}
        </span>
      ) : null}
    </span>
  );
}
