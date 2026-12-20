import { useCallback, useEffect, useRef, useState } from "react";
import { formatDimensions, type Pattern } from "../lib/patterns";
import { PaletteDots } from "./PatternCard";

const AXES = [
  ["vintage", "Vintage"],
  ["pattern", "Repeat"],
  ["color", "Color"],
  ["sharpness", "Sharpness"],
  ["resolution", "Resolution"],
] as const;

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function Lightbox({
  pattern,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  pattern: Pattern | null;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);

  const handleKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onPrev();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onNext();
      }
      if (event.key === "Tab") {
        const panel = panelRef.current;
        if (!panel) return;
        // Hidden breakpoint variants stay in the DOM; only trap visible ones.
        const focusable = [
          ...panel.querySelectorAll<HTMLElement>(FOCUSABLE),
        ].filter((el) => el.getClientRects().length > 0);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!panel.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    },
    [onClose, onPrev, onNext]
  );

  const isOpen = pattern !== null;

  // Focus, scroll lock and focus restore belong to open/close only. Keeping
  // them out of the key-handler effect stops re-renders from stealing focus.
  useEffect(() => {
    if (!isOpen) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      // The card may be gone if a filter changed while the lightbox was open.
      const target = returnFocusRef.current;
      if (target && document.contains(target)) target.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, handleKey]);

  if (!pattern) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-[1000] bg-black md:flex md:items-center md:justify-center md:bg-black/60 md:p-6 md:backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="relative flex h-dvh w-full flex-col bg-black md:h-auto md:max-h-[92dvh] md:max-w-6xl md:flex-row md:overflow-hidden md:rounded-lg md:border md:border-border md:bg-card md:shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <p aria-live="polite" className="sr-only">
          {`${index + 1} of ${total}: ${pattern.title}`}
        </p>

        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black md:bg-black/5 md:p-3 md:dark:bg-black/40">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-10 flex size-10 items-center justify-center rounded-full bg-black/45 text-sm text-white backdrop-blur transition hover:bg-black/65 md:left-4 md:top-4"
          >
            <span className="md:hidden">←</span>
            <span className="hidden md:inline">✕</span>
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous image"
                className="absolute left-2 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 md:left-3 md:size-11"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next image"
                className="absolute right-2 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 md:right-3 md:size-11"
              >
                ›
              </button>
            </>
          )}

          {failedId === pattern.id ? (
            <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-white/70 md:text-muted-foreground">
              <p>This image could not be loaded.</p>
              <a
                href={pattern.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-white md:hover:text-foreground"
              >
                Original ↗
              </a>
            </div>
          ) : (
            <img
              key={pattern.id}
              src={pattern.image}
              alt={pattern.title}
              width={pattern.width}
              height={pattern.height}
              decoding="async"
              onError={() => setFailedId(pattern.id)}
              className="max-h-full w-auto max-w-full object-contain"
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
            <span className="min-w-0 truncate rounded-full bg-black/50 px-3 py-1.5 text-xs text-white backdrop-blur">
              {pattern.title} · {pattern.rating.score}
            </span>
            <span className="shrink-0 rounded-full bg-black/50 px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-white backdrop-blur">
              {index + 1}/{total}
            </span>
          </div>
        </div>

        <aside className="hidden w-full shrink-0 flex-col overflow-y-auto overscroll-contain bg-card p-5 md:flex md:w-[340px]">
          <div className="min-w-0">
            <h2
              id="lightbox-title"
              className="font-display text-2xl leading-tight"
            >
              {pattern.title}
            </h2>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {formatDimensions(pattern)} · {pattern.source.name}
            </p>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-5xl tabular-nums">
              {pattern.rating.score}
            </span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>

          <dl className="mt-4 space-y-2">
            {AXES.map(([key, label]) => (
              <div
                key={key}
                className="grid grid-cols-[110px_1fr_28px] items-center gap-2"
              >
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-accent"
                    style={{ width: `${pattern.rating[key]}%` }}
                  />
                </dd>
                <dd className="text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                  {pattern.rating[key]}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 border-t border-border pt-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Palette
            </p>
            <div className="mt-2 flex items-center gap-2">
              <PaletteDots palette={pattern.palette} size="size-5" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {pattern.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-5 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            {pattern.source.creator && (
              <p>
                By{" "}
                <span className="text-foreground">
                  {pattern.source.creator}
                </span>
              </p>
            )}
            {pattern.source.license && (
              <p>
                License:{" "}
                {pattern.source.licenseUrl ? (
                  <a
                    href={pattern.source.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    {pattern.source.license}
                  </a>
                ) : (
                  pattern.source.license
                )}
              </p>
            )}
            <a
              href={pattern.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block underline underline-offset-2 hover:text-foreground"
            >
              Original ↗
            </a>
            <a
              href={pattern.image}
              download={`${pattern.id}.webp`}
              className="mt-1 inline-block underline underline-offset-2 hover:text-foreground"
            >
              Download ↓
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
