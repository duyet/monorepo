import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  type ArtLayer,
  type TwinRef,
  describePiece,
  hash,
  layersForRoll,
  stackLabel,
} from "../lib/code-mix";
import { formatDimensions, type Pattern } from "../lib/patterns";
import { CodeStack } from "./CodeArt";

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

const LIKE_KEY = "aesthetic:likes";

export interface LightboxSubject {
  id: string;
  likeId: string;
  title: string;
  colors: string[];
  twin: TwinRef | null;
  pattern: Pattern | null;
  /** Code cards open on their own layers. Photos leave this empty (roll 0 reproduces). */
  pinnedLayers?: readonly ArtLayer[];
  pinnedAnimate?: boolean;
  startInCode: boolean;
  sourceUrl: string;
  sourceName: string;
  creator?: string;
  license?: string;
}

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
  subject,
  index,
  total,
  showNav,
  onClose,
  onPrev,
  onNext,
}: {
  subject: LightboxSubject | null;
  index: number;
  total: number;
  /** Prev/next stay on the photo strip. Code-only opens leave this false. */
  showNav: boolean;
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
  const [roll, setRoll] = useState(0);
  const subjectId = subject?.id ?? null;
  const codeFirst = subject?.startInCode ?? false;
  // Reset during render so a new item does not paint the previous roll.
  const [seen, setSeen] = useState({ id: subjectId, codeFirst });
  if (subjectId !== seen.id || codeFirst !== seen.codeFirst) {
    setSeen({ id: subjectId, codeFirst });
    setRoll(0);
    setView(codeFirst ? "code" : "photo");
  }

  const art = useMemo(() => {
    if (!subject) return null;
    // Roll 0 on a code card is the drawing that was opened. Photos reproduce.
    if (roll === 0 && subject.pinnedLayers && subject.pinnedLayers.length > 0) {
      return {
        layers: subject.pinnedLayers,
        animate: subject.pinnedAnimate !== false,
      };
    }
    return layersForRoll(
      subject.colors,
      subject.twin,
      roll,
      hash(subject.likeId)
    );
  }, [subject, roll]);

  const handleKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (
        (event.key === "ArrowLeft" || event.key === "ArrowRight") &&
        showNav
      ) {
        event.preventDefault();
        if (event.key === "ArrowLeft") onPrev();
        else onNext();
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
    [onClose, onPrev, onNext, showNav]
  );

  const isOpen = subject !== null;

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

  if (!subject) return null;

  const pattern = subject.pattern;
  const showPhoto = view === "photo" && pattern !== null;
  const fullLoaded = pattern ? loadedIds.has(pattern.id) : false;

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
          {pattern && showNav
            ? `${index + 1} of ${total}: ${subject.title}`
            : subject.title}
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

          {showNav && total > 1 && (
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

          {!showPhoto && art ? (
            <div className="absolute inset-0">
              <CodeStack
                key={`${subject.id}-${roll}`}
                layers={art.layers}
                animate={art.animate}
              />
            </div>
          ) : pattern ? (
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
          ) : null}
        </div>

        <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-white md:px-5">
          <div className="flex items-center gap-3">
            <h2
              id="lightbox-title"
              className="min-w-0 flex-1 truncate font-medium text-lg leading-tight sm:text-xl"
            >
              {subject.title}
            </h2>
            {pattern && (
              <span className="flex shrink-0 items-baseline gap-1">
                <span className="font-mono text-xl tabular-nums">
                  {pattern.rating.score}
                </span>
                <span className="text-[10px] text-white/50">/ 100</span>
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="min-w-0 basis-full truncate text-[11px] text-white/50 md:basis-auto md:flex-1">
              {pattern && showNav
                ? `${index + 1}/${total} · ${formatDimensions(pattern)} · `
                : null}
              {subject.sourceName}
              {subject.creator ? ` · ${subject.creator}` : ""}
              {subject.license ? ` · ${subject.license}` : ""}
            </p>
            {!showPhoto && art && (
              <span className="basis-full">
                <p className="text-[10px] leading-snug text-white/45">
                  {stackLabel(art.layers)}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-white/75">
                  {describePiece(art.layers).about}
                </p>
                <span className="mt-1 flex flex-wrap gap-1">
                  {describePiece(art.layers).tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] text-white/70"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                // The first press on a photo shows its reproduction (roll 0).
                // Later presses reroll only this item.
                if (view !== "code") {
                  setView("code");
                  return;
                }
                setRoll((value) => value + 1);
              }}
              className="rounded-full px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              Shuffle code art
            </button>
            {pattern && (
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
            <LikeButton id={subject.likeId} />
            <a
              href={subject.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              Original ↗
            </a>
            {pattern && <DownloadControl key={pattern.id} pattern={pattern} />}
          </div>
        </div>
      </div>
    </div>
  );
}
