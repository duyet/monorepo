import { type MouseEvent, useEffect, useRef, useState } from "react";

/** The row of screenshots that the same figure holds. */
const rowOf = (element: Element) =>
  element.closest("figure")?.querySelector<HTMLElement>(".ar26-phones");

/** Two arrows under a row of screenshots that scrolls sideways. */
export default function SliderNav() {
  const nav = useRef<HTMLParagraphElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const row = nav.current && rowOf(nav.current);
    if (!row) return;
    const observer = new ResizeObserver(() =>
      setScrolls(row.scrollWidth > row.clientWidth + 1)
    );
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  function go(step: 1 | -1, event: MouseEvent<HTMLButtonElement>) {
    const row = rowOf(event.currentTarget);
    // The other theme's images are hidden, so they take no place in the row.
    const shown = [...(row?.children ?? [])].find(
      (child) => (child as HTMLElement).offsetWidth > 0
    ) as HTMLElement | undefined;
    if (!row || !shown) return;
    const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
    const end = row.scrollWidth - row.clientWidth;
    let left = row.scrollLeft + step * (shown.offsetWidth + gap);
    // Past either end, go round.
    if (step === 1 && row.scrollLeft >= end - 1) left = 0;
    if (step === -1 && row.scrollLeft <= 1) left = end;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  }

  return (
    <p ref={nav} className="ar26-nav" hidden={!scrolls}>
      <button
        type="button"
        aria-label="Previous"
        onClick={(event) => go(-1, event)}
      >
        ←
      </button>
      <button type="button" aria-label="Next" onClick={(event) => go(1, event)}>
        →
      </button>
    </p>
  );
}
