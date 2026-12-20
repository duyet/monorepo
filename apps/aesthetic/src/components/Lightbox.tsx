import { useCallback, useEffect, useRef, useState } from "react";
import { formatDimensions, type Pattern } from "../lib/patterns";
import { PaletteDots } from "./PatternCard";

const AXES = [
  ["vintage", "Vintage palette"],
  ["pattern", "Pattern repeat"],
  ["color", "Colorfulness"],
  ["sharpness", "Sharpness"],
  ["resolution", "Resolution"],
] as const;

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
        const focusable = [
          ...panel.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
          ),
        ];
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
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
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl md:flex-row"
        onClick={(event) => event.stopPropagation()}
      >
        <p aria-live="polite" className="sr-only">
          {`${index + 1} of ${total}: ${pattern.title}`}
        </p>

        <div className="flex min-h-0 flex-1 items-center justify-center bg-black/5 p-3 dark:bg-black/40">
          {failedId === pattern.id ? (
            <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted-foreground">
              <p>This image could not be loaded.</p>
              <a
                href={pattern.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                Open the original ↗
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
              className="max-h-[45dvh] w-auto max-w-full object-contain md:max-h-[88dvh]"
            />
          )}
        </div>

        <aside className="flex min-h-0 w-full flex-col overflow-y-auto overscroll-contain p-5 md:w-[340px] md:shrink-0">
          <div className="flex items-start justify-between gap-4">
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
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-sm text-muted-foreground transition hover:text-foreground"
            >
              ✕
            </button>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-5xl tabular-nums">
              {pattern.rating.score}
            </span>
            <span className="text-xs text-muted-foreground">
              aesthetic score / 100
            </span>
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
              Open the original ↗
            </a>
            <a
              href={pattern.image}
              download={`${pattern.id}.webp`}
              className="mt-1 inline-block underline underline-offset-2 hover:text-foreground"
            >
              Download image ↓
            </a>
          </div>

          <div className="sticky bottom-0 mt-5 flex items-center justify-between gap-2 border-t border-border bg-card pb-1 pt-3">
            <button
              type="button"
              onClick={onPrev}
              className="min-h-11 flex-1 rounded-md border border-border px-3 py-2 text-xs transition hover:bg-muted md:flex-none"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={onNext}
              className="min-h-11 flex-1 rounded-md border border-border px-3 py-2 text-xs transition hover:bg-muted md:flex-none"
            >
              Next →
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
