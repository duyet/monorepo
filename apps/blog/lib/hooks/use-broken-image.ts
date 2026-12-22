import { type RefObject, useEffect, useRef, useState } from "react";

/** Tells when an image does not load. Spread `image` on the `<img>`. */
export function useBrokenImage(): {
  broken: boolean;
  image: { ref: RefObject<HTMLImageElement | null>; onError: () => void };
} {
  const ref = useRef<HTMLImageElement>(null);
  const [broken, setBroken] = useState(false);

  // An image in the page's HTML can fail before React is there to hear it.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete) img.decode().catch(() => setBroken(true));
  }, []);

  return { broken, image: { ref, onError: () => setBroken(true) } };
}
