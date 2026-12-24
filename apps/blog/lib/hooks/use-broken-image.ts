import { type RefObject, useEffect, useRef, useState } from "react";

/**
 * Tells when the image at `src` does not load. Spread `image` on the `<img>`.
 * A component that stays while its post changes starts again with each `src`.
 */
export function useBrokenImage(src: string | undefined): {
  broken: boolean;
  image: { ref: RefObject<HTMLImageElement | null>; onError: () => void };
} {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState<string>();

  // An image in the page's HTML can fail before React is there to hear it.
  useEffect(() => {
    const img = ref.current;
    if (!img?.complete) return;
    let current = true;
    img.decode().catch(() => {
      if (current) setFailed(src);
    });
    return () => {
      current = false;
    };
  }, [src]);

  return {
    broken: src !== undefined && failed === src,
    image: { ref, onError: () => setFailed(src) },
  };
}
