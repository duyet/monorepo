import type { TOCItem } from "@duyet/libs/extractHeadings";
import { List, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const TOC_TOP = 80; // matches `top-20` (5rem)
const TOC_GAP = 24; // breathing room before the TOC yields to other content

// Persist the reader's "hide the table of contents" choice for a year so the
// sidebar stays dismissed across visits. The floating button still lets them
// reopen it on demand.
const TOC_COOKIE = "toc-dismissed";
function readTocDismissed(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((c) => c === `${TOC_COOKIE}=1`);
}
function writeTocDismissed(dismissed: boolean): void {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 365;
  // biome-ignore lint/suspicious/noDocumentCookie: tiny SSR-safe preference flag; async Cookie Store API isn't worth it here.
  document.cookie = `${TOC_COOKIE}=${dismissed ? "1" : "0"}; path=/; max-age=${maxAge}; samesite=lax`;
}

export function TableOfContents({ headings }: { headings: TOCItem[] }) {
  const [activeId, setActiveId] = useState<string>("");
  const [hidden, setHidden] = useState(false);
  const [isOverlapping, setIsOverlapping] = useState(false);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [isSidebarDismissed, setIsSidebarDismissed] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  // Kept while the sidebar is hidden, or it would come back at once.
  const asideHeight = useRef(0);

  // Restore the persisted "dismissed" choice on mount (client-only, so SSR and
  // the first render agree on `false` and there's no hydration mismatch).
  useEffect(() => {
    if (readTocDismissed()) setIsSidebarDismissed(true);
  }, []);

  // Closing the TOC (sidebar or overlay) hides it and remembers the choice so
  // it stays closed on the next visit; the floating button still reopens it.
  const hideTOC = () => {
    setIsSidebarDismissed(true);
    setIsOverlayOpen(false);
    writeTocDismissed(true);
  };

  useEffect(() => {
    const ids = headings.map((h) => h.id);
    if (ids.length === 0) return;

    // Scroll-spy: the active section is the last heading scrolled past (the
    // nearest one whose top is above a small offset under the fixed header).
    // This keeps a section highlighted while reading its body, not only while
    // a heading crosses a band.
    const onScroll = () => {
      const offset = 120;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = id;
        } else {
          break;
        }
      }
      setActiveId(current);

      if (asideRef.current) asideHeight.current = asideRef.current.offsetHeight;
      const tocBottom = TOC_TOP + asideHeight.current + TOC_GAP;
      checkOverlap(tocBottom);

      // Hide the floating TOC once the footer (series/related/changelog)
      // scrolls up into the vertical band the fixed TOC occupies, so the two
      // never visually collide.
      const footer = document.getElementById("post-footer");
      if (footer) {
        setHidden(footer.getBoundingClientRect().top <= tocBottom);
      }
    };

    // Wide tables and pictures reach under the sidebar, and so can the picture
    // of a post with its own header. It steps aside only while one passes.
    const checkOverlap = (tocBottom: number) => {
      const prose = document.querySelector(".typeset");
      if (!prose) return;

      const cover = document.querySelector(".post-reader > header img");
      const blocks = [...(cover ? [cover] : []), ...prose.children];

      const sidebarWidth = 220;
      const sidebarMargin = 24;
      const limit = window.innerWidth - sidebarWidth - sidebarMargin - TOC_GAP;

      setIsOverlapping(
        window.innerWidth < 1280 ||
          blocks.some((child) => {
            // The box round one picture is wide even when the picture is not.
            const content = child.matches(".post-media")
              ? child.querySelector("img")
              : child;
            const rect = (content ?? child).getBoundingClientRect();
            return (
              rect.right > limit &&
              rect.bottom > TOC_TOP - TOC_GAP &&
              rect.top < tocBottom
            );
          })
      );
    };

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const observer = new MutationObserver(onScroll);
    const prose = document.querySelector(".typeset");
    if (prose) {
      observer.observe(prose, { childList: true, subtree: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
    };
  }, [headings]);

  if (headings.length === 0) return null;

  const showSidebar = !isSidebarDismissed && !isOverlapping && !hidden;
  const showFloatingButton = isSidebarDismissed || isOverlapping || hidden;

  const handleLinkClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setActiveId(id);
    setIsOverlayOpen(false);
  };

  return (
    <>
      {/* Desktop fixed sidebar TOC (shown on wide screens without overlap) */}
      {showSidebar && (
        <aside
          ref={asideRef}
          className="toc-aside hidden xl:block fixed right-6 top-20 w-[220px] bg-[var(--rd-bg)] p-3 transition-all duration-200"
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-[var(--rd-text-3)] text-[13px] flex items-center gap-1.5">
              <List className="h-3.5 w-3.5" />
              On this page
            </p>
            <button
              onClick={hideTOC}
              className="p-1 text-[var(--rd-text-3)] hover:text-[var(--rd-text)] transition-colors"
              title="Dismiss TOC sidebar"
              aria-label="Dismiss TOC sidebar"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <nav className="flex flex-col gap-1.5">
            {headings.map((h) => (
              <a
                key={h.id}
                href={`#${h.id}`}
                onClick={(e) => handleLinkClick(e, h.id)}
                className={`block text-[13px] leading-snug no-underline transition-colors truncate ${
                  h.level === 3 ? "pl-3" : ""
                } ${
                  activeId === h.id
                    ? "text-[var(--rd-text)] font-medium"
                    : "text-[var(--rd-text-3)] hover:text-[var(--rd-text)]"
                }`}
              >
                {h.text}
              </a>
            ))}
          </nav>
        </aside>
      )}

      {/* Floating Toggle Button and Overlay Panel (shown when sidebar is hidden/dismissed or overlaps) */}
      {showFloatingButton && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
          {/* Floating TOC Card Overlay */}
          {isOverlayOpen && (
            <div className="mb-2 max-h-[70vh] w-[min(18rem,calc(100vw-3rem))] overflow-y-auto bg-[var(--rd-bg)] p-4 text-[var(--rd-text)] shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-[13px] text-[var(--rd-text-3)]">
                  <List className="h-3.5 w-3.5" />
                  On this page
                </div>
                <button
                  onClick={hideTOC}
                  className="p-1 text-[var(--rd-text-3)] hover:text-[var(--rd-text)] transition-colors"
                  aria-label="Close table of contents"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex flex-col gap-1.5">
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    onClick={(e) => handleLinkClick(e, h.id)}
                    className={`block text-[13px] leading-snug no-underline transition-colors truncate ${
                      h.level === 3 ? "pl-3" : ""
                    } ${
                      activeId === h.id
                        ? "text-[var(--rd-text)] font-medium"
                        : "text-[var(--rd-text-3)] hover:text-[var(--rd-text)]"
                    }`}
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          {/* Floating Action Button */}
          <button
            onClick={() => setIsOverlayOpen(!isOverlayOpen)}
            className="flex h-11 w-11 items-center justify-center bg-[var(--rd-text)] text-[var(--rd-bg)] transition-colors hover:bg-[var(--rd-text-2)]"
            aria-label="Toggle Table of Contents"
          >
            {isOverlayOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <List className="h-5 w-5" />
            )}
          </button>
        </div>
      )}
    </>
  );
}
