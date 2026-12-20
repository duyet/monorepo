import { useCallback, useEffect } from "react";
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
  onClose,
  onPrev,
  onNext,
}: {
  pattern: Pattern | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const handleKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onPrev();
      if (event.key === "ArrowRight") onNext();
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    if (!pattern) return;
    window.addEventListener("keydown", handleKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previous;
    };
  }, [pattern, handleKey]);

  if (!pattern) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={pattern.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl md:flex-row"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex min-h-0 flex-1 items-center justify-center bg-black/5 p-3 dark:bg-black/40">
          <img
            src={pattern.image}
            alt={pattern.title}
            className="max-h-[55dvh] w-auto max-w-full object-contain md:max-h-[88dvh]"
          />
        </div>

        <aside className="flex w-full shrink-0 flex-col overflow-y-auto p-5 md:w-[340px]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-2xl leading-tight">
                {pattern.title}
              </h2>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {formatDimensions(pattern)} · {pattern.source.name}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="shrink-0 rounded-full border border-border px-2 py-0.5 text-sm text-muted-foreground transition hover:text-foreground"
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
          </div>

          <div className="mt-auto flex items-center justify-between pt-5">
            <button
              type="button"
              onClick={onPrev}
              className="rounded-md border border-border px-2.5 py-1 text-xs transition hover:bg-muted"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={onNext}
              className="rounded-md border border-border px-2.5 py-1 text-xs transition hover:bg-muted"
            >
              Next →
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
