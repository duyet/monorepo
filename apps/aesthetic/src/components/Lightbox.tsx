import { useCallback, useEffect, useRef, useState } from "react";
import twinsData from "../data/twins.json";
import { formatDimensions, type Pattern } from "../lib/patterns";
import { CodeCanvas } from "./CodeArt";

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

const LIKE_KEY = "aesthetic:likes";

type Twin = {
  pattern: string;
  variant: string;
  seed: number;
  palette: Record<string, unknown>;
};

const twins = twinsData as Record<string, Twin>;

function readLikes(): string[] {
  try {
    const raw = localStorage.getItem(LIKE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

/** Local-only like; the site is static, so there is no server to count it. */
function LikeButton({ id }: { id: string }) {
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setLiked(readLikes().includes(id));
  }, [id]);

  const toggle = useCallback(() => {
    setLiked((current) => {
      const next = !current;
      const ids = new Set(readLikes());
      if (next) ids.add(id);
      else ids.delete(id);
      try {
        localStorage.setItem(LIKE_KEY, JSON.stringify([...ids]));
      } catch {
        // Storage can be unavailable (private mode); the toggle still works.
      }
      return next;
    });
  }, [id]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      className={`flex size-9 shrink-0 items-center justify-center rounded-full text-lg transition hover:bg-white/10 ${
        liked ? "text-red-500" : "text-white/70 hover:text-white"
      }`}
    >
      <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
    </button>
  );
}

/**
 * Download the image at a chosen long edge. Sizes at or above the stored file
 * just link to it; smaller ones are re-encoded in the browser.
 */
function DownloadControl({ pattern }: { pattern: Pattern }) {
  const max = Math.min(1600, Math.max(pattern.width, pattern.height));
  const presets = [...new Set([480, 800, 1200, max])]
    .filter((size) => size <= max)
    .sort((a, b) => a - b);
  const [choice, setChoice] = useState(
    String(presets[presets.length - 1] ?? max)
  );
  const [custom, setCustom] = useState(presets[presets.length - 1] ?? max);
  const [busy, setBusy] = useState(false);

  const saveOriginal = useCallback(() => {
    const link = document.createElement("a");
    link.href = pattern.image;
    link.download = `${pattern.id}.webp`;
    link.click();
  }, [pattern.id, pattern.image]);

  const download = useCallback(async () => {
    const target = Math.max(
      64,
      Math.min(max, choice === "custom" ? custom : Number(choice))
    );
    if (target >= max) {
      saveOriginal();
      return;
    }
    setBusy(true);
    try {
      const image = new Image();
      image.src = pattern.image;
      await image.decode();
      const scale = target / Math.max(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob =
        (await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/webp", 0.9)
        )) ??
        (await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.92)
        ));
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${pattern.id}-${target}px.${blob.type === "image/jpeg" ? "jpg" : "webp"}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // A failed resize should not cost the download entirely.
      saveOriginal();
    } finally {
      setBusy(false);
    }
  }, [choice, custom, max, pattern.id, pattern.image, saveOriginal]);

  return (
    <span className="flex items-center gap-1">
      <select
        value={choice}
        onChange={(event) => setChoice(event.target.value)}
        aria-label="Download size (long edge)"
        className="rounded-full bg-white/10 px-2 py-1.5 text-xs text-white outline-none transition focus:bg-white/20"
      >
        {presets.map((size) => (
          <option key={size} value={size} className="text-foreground">
            {size >= max ? "Full" : `${size}px`}
          </option>
        ))}
        <option value="custom" className="text-foreground">
          Custom
        </option>
      </select>
      {choice === "custom" && (
        <input
          type="number"
          min={64}
          max={max}
          step={16}
          value={custom}
          onChange={(event) => setCustom(Number(event.target.value))}
          aria-label="Custom size in pixels (long edge)"
          className="w-16 rounded-full bg-white/10 px-2 py-1.5 text-right text-xs tabular-nums text-white outline-none focus:bg-white/20"
        />
      )}
      <button
        type="button"
        onClick={download}
        disabled={busy}
        className="rounded-full px-2 py-1.5 text-xs text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
      >
        {busy ? "…" : "Download ↓"}
      </button>
    </span>
  );
}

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
  const [loadedIds, setLoadedIds] = useState<Set<string>>(() => new Set());
  const [view, setView] = useState<"photo" | "code">("photo");
  const patternId = pattern?.id;

  useEffect(() => {
    setView("photo");
  }, [patternId]);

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

  const fullLoaded = loadedIds.has(pattern.id);
  const twin = twins[pattern.id];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-[1000] flex bg-black/90 backdrop-blur-sm md:items-center md:justify-center md:p-6"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="relative flex h-dvh w-full flex-col bg-black md:h-[92dvh] md:max-w-6xl md:overflow-hidden md:rounded-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <p aria-live="polite" className="sr-only">
          {`${index + 1} of ${total}: ${pattern.title}`}
        </p>

        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden md:p-3">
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

          {view === "code" && twin ? (
            <div className="absolute inset-0">
              <CodeCanvas
                pattern={twin.pattern}
                variant={twin.variant}
                palette={twin.palette}
                seed={twin.seed}
                grain={0.55}
                className="block h-full w-full"
              />
            </div>
          ) : (
            <>
              {/* The thumb is already in cache from the grid, so it paints at
                  once and fixes the box; the full image fades in over it. */}
              <div className="relative flex max-h-full max-w-full items-center justify-center">
                <img
                  src={pattern.thumb}
                  alt=""
                  aria-hidden="true"
                  width={pattern.width}
                  height={pattern.height}
                  className="max-h-full w-auto max-w-full object-contain"
                />
                {failedId !== pattern.id && (
                  <img
                    key={pattern.id}
                    src={pattern.image}
                    alt={pattern.title}
                    width={pattern.width}
                    height={pattern.height}
                    decoding="async"
                    onLoad={() =>
                      setLoadedIds((ids) => new Set(ids).add(pattern.id))
                    }
                    onError={() => setFailedId(pattern.id)}
                    className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ${
                      fullLoaded ? "opacity-100" : "opacity-0"
                    }`}
                  />
                )}
              </div>

              {failedId === pattern.id && (
                <a
                  href={pattern.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-x-0 bottom-0 flex justify-center p-4 text-xs text-white/80 underline underline-offset-2"
                >
                  Full image failed · Original ↗
                </a>
              )}
            </>
          )}
        </div>

        <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-white md:px-5">
          <div className="flex items-center gap-3">
            <h2
              id="lightbox-title"
              className="min-w-0 font-medium flex-1 truncate text-lg leading-tight sm:text-xl"
            >
              {pattern.title}
            </h2>
            <span className="flex shrink-0 items-baseline gap-1">
              <span className="font-mono text-xl tabular-nums">
                {pattern.rating.score}
              </span>
              <span className="text-[10px] text-white/50">/ 100</span>
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="min-w-0 basis-full truncate text-[11px] text-white/50 md:basis-auto md:flex-1">
              {index + 1}/{total} · {formatDimensions(pattern)} ·{" "}
              {pattern.source.name}
              {pattern.source.creator ? ` · ${pattern.source.creator}` : ""}
              {pattern.source.license ? ` · ${pattern.source.license}` : ""}
            </p>
            {twin && (
              <button
                type="button"
                onClick={() =>
                  setView((value) => (value === "code" ? "photo" : "code"))
                }
                aria-pressed={view === "code"}
                className="rounded-full px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                {view === "code" ? "Photo" : "Code"}
              </button>
            )}
            <LikeButton id={pattern.id} />
            <a
              href={pattern.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              Original ↗
            </a>
            <DownloadControl pattern={pattern} />
          </div>
        </div>
      </div>
    </div>
  );
}
