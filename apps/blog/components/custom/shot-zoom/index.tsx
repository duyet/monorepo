import { useEffect, useRef, useState } from "react";

/** The pictures that open: screenshots, not the logos in a diagram. */
const SHOTS = "figure.ar26-fig :is(.ar26-phones, .ar26-mock) img";

/**
 * A tap on any screenshot of the post opens it over the page. A second tap
 * shows it at three screens wide, so small text can be read. The post places
 * this once.
 */
export default function ShotZoom() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState<{ src: string; alt: string }>();
  const [large, setLarge] = useState(false);

  useEffect(() => {
    function open(event: MouseEvent) {
      const image = (event.target as Element).closest<HTMLImageElement>(SHOTS);
      if (!image || image.closest("a")) return;
      setLarge(false);
      setShot({ src: image.currentSrc || image.src, alt: image.alt });
      dialog.current?.showModal();
    }
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);

  return (
    <dialog
      ref={dialog}
      className={large ? "ar26-zoom is-large" : "ar26-zoom"}
      aria-label={shot?.alt}
      onClose={() => setShot(undefined)}
    >
      <div>
        {shot ? (
          <img
            src={shot.src}
            alt={shot.alt}
            style={large ? { width: "300vw" } : undefined}
            onClick={(event) => {
              event.stopPropagation();
              setLarge(!large);
            }}
          />
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={() => dialog.current?.close()}
      >
        ×
      </button>
    </dialog>
  );
}
