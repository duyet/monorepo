import { ChevronDown } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export interface CommentLink {
  href: string;
  label: string;
}

const linkClass =
  "inline-flex items-center text-[0.8125rem] text-[var(--rd-text-3)] no-underline hover:text-[var(--rd-text)]";

/** One comment link stays a link. Two or more collapse into a Comment menu. */
export function CommentMenu({ links }: { links: CommentLink[] }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const host = rootRef.current;
    const panel = panelRef.current;
    if (!host || !panel) return;
    const place = () => {
      const edge = host.getBoundingClientRect();
      const width = panel.getBoundingClientRect().width;
      const overflowsRight = edge.left + width > window.innerWidth - 16;
      panel.style.left = overflowsRight ? "auto" : "0px";
      panel.style.right = overflowsRight ? "0px" : "auto";
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);

  if (links.length === 0) return null;

  if (links.length === 1) {
    const only = links[0];
    return (
      <a
        href={only.href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        {only.label}
      </a>
    );
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className={`${linkClass} gap-1`}
      >
        Comment
        <ChevronDown
          className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div
          ref={panelRef}
          role="menu"
          className="absolute top-full z-20 mt-1 min-w-36 border border-[var(--rd-text-4)] bg-[var(--rd-bg)] py-1"
        >
          {links.map((link) => (
            <a
              key={link.href}
              role="menuitem"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="block whitespace-nowrap px-3 py-1.5 text-[0.8125rem] text-[var(--rd-text)] no-underline hover:bg-[var(--rd-surface)]"
            >
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
