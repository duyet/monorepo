import { memo, useEffect, useRef, useState } from "react";
import { fallbackColor, type Pattern } from "../lib/patterns";

export const PatternCard = memo(function PatternCard({
  pattern,
  onOpen,
  priority = false,
}: {
  pattern: Pattern;
  onOpen: (pattern: Pattern) => void;
  /** First rows load eagerly so the largest visible image is not delayed. */
  priority?: boolean;
}) {
  // The palette tone holds the image's space while it loads; the img stays in
  // the layout (width/height attributes) and only fades in once decoded.
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading"
  );
  const imgRef = useRef<HTMLImageElement>(null);
  // A cached image can finish before hydration attaches onLoad, so check once.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setStatus(img.naturalWidth > 0 ? "loaded" : "error");
  }, []);
  return (
    <button
      type="button"
      onClick={() => onOpen(pattern)}
      className="mb-3 block w-full break-inside-avoid overflow-hidden rounded-md bg-card text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span
        className={`relative block ${
          status === "loading" ? "animate-pulse" : ""
        }`}
        style={{ backgroundColor: fallbackColor(pattern.palette) }}
      >
        <img
          ref={imgRef}
          src={pattern.thumb}
          alt=""
          width={pattern.width}
          height={pattern.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={`block h-auto w-full transition-opacity duration-300 ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
        {status === "error" && (
          <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-muted-foreground">
            Preview unavailable
          </span>
        )}
      </span>
    </button>
  );
});
