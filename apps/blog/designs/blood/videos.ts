import { useEffect } from "react";
import { parseTweetId } from "@/lib/x-embed";

const X = "https://platform.twitter.com";
const BOX = ".blood-video";

/** How long a mouse rests on a still before its player loads. */
const HOVER_MS = 150;
/** X reports the player's size when it has painted. Without a report, trust
 * the page load after this long. */
const PAINT_MS = 3000;

/**
 * X's own player over the still, without the text of the post: a `maxWidth`
 * above the width of a post leaves only the video.
 */
function addPlayer(box: HTMLElement): void {
  if (box.querySelector("iframe")) return;
  const link = box.querySelector("a");
  const id = link && parseTweetId(link.href);
  if (!id) return;

  const frame = document.createElement("iframe");
  frame.src = `${X}/embed/Tweet.html?id=${id}&maxWidth=1920&theme=dark&dnt=true`;
  frame.title = link.querySelector("img")?.alt ?? "Video on X";
  frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
  frame.allowFullscreen = true;
  frame.scrolling = "no";

  const ready = () => {
    if (!frame.isConnected || "ready" in box.dataset) return;
    window.removeEventListener("message", onMessage);
    // A reader who pressed the link by keyboard goes on in the player.
    const focus = document.activeElement === link;
    box.dataset.ready = "";
    delete box.dataset.wait;
    link.tabIndex = -1;
    if (focus) frame.focus({ preventScroll: true });
  };
  const onMessage = (event: MessageEvent) => {
    if (event.origin === X && event.source === frame.contentWindow) {
      if (JSON.stringify(event.data).includes("height")) ready();
    }
  };
  window.addEventListener("message", onMessage);
  frame.addEventListener("load", () => setTimeout(ready, PAINT_MS));
  box.append(frame);
}

/**
 * Plays the videos of the post inside the page. Nothing of a video loads before
 * the reader points at its still or presses it. Without JavaScript, or with a
 * modifier key, the still is a plain link to the post on X.
 */
export function useBloodVideos(): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const boxOf = (event: Event) =>
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(BOX)
        : null;

    const onOver = (event: PointerEvent) => {
      clearTimeout(timer);
      const box = boxOf(event);
      if (box && event.pointerType === "mouse") {
        timer = setTimeout(addPlayer, HOVER_MS, box);
      }
    };
    const onClick = (event: MouseEvent) => {
      const box = boxOf(event);
      if (!box || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      box.dataset.wait = "";
      addPlayer(box);
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
    };
  }, []);
}
