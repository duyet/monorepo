import { useEffect } from "react";
import { parseTweetId } from "@/lib/x-embed";

const X = "https://platform.twitter.com";
const BOX = ".blood-video";

/** How long a mouse rests on a still before its player loads. */
const HOVER_MS = 150;
/** X reports the player's size when it has painted. Without that report in this
 * long, the player counts as failed: a blocked or broken frame also "loads". */
const PAINT_MS = 10_000;

interface Player {
  /** Starts the wait for X's report again. */
  wait: () => void;
  /** Takes the player away and leaves the still as it was. */
  remove: () => void;
}

/**
 * X's own player over the still, without the text of the post: a `maxWidth`
 * above the width of a post leaves only the video. `onSettled` runs once, when
 * the player has painted or has failed.
 */
function addPlayer(
  box: HTMLElement,
  link: HTMLAnchorElement,
  id: string,
  onSettled: (painted: boolean) => void
): Player {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const frame = document.createElement("iframe");
  frame.src = `${X}/embed/Tweet.html?id=${id}&maxWidth=1920&theme=dark&dnt=true`;
  frame.title = link.querySelector("img")?.alt ?? "Video on X";
  frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
  frame.allowFullscreen = true;
  frame.scrolling = "no";

  const stopWaiting = () => {
    clearTimeout(timer);
    window.removeEventListener("message", onMessage);
    delete box.dataset.wait;
  };
  const remove = () => {
    stopWaiting();
    frame.remove();
  };
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      remove();
      onSettled(false);
    }, PAINT_MS);
  };
  const onMessage = (event: MessageEvent) => {
    if (event.origin !== X || event.source !== frame.contentWindow) return;
    if (!JSON.stringify(event.data).includes("height")) return;
    stopWaiting();
    // A reader who pressed the link by keyboard goes on in the player.
    const focus = document.activeElement === link;
    box.dataset.ready = "";
    link.tabIndex = -1;
    if (focus) frame.focus({ preventScroll: true });
    onSettled(true);
  };

  window.addEventListener("message", onMessage);
  box.append(frame);
  wait();
  return { wait, remove };
}

/**
 * Plays the videos of the post inside the page. Nothing of a video loads before
 * the reader points at its still or presses it. Without JavaScript, with a
 * modifier key, or after its player failed, the still is a plain link to the
 * post on X.
 */
export function useBloodVideos(): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const waiting = new Map<HTMLElement, Player>();
    const failed = new WeakSet<HTMLElement>();

    const load = (box: HTMLElement) => {
      if (failed.has(box) || box.querySelector("iframe")) return;
      const link = box.querySelector("a");
      const id = link && parseTweetId(link.href);
      if (!id) return;
      const player = addPlayer(box, link, id, (painted) => {
        waiting.delete(box);
        if (!painted) failed.add(box);
      });
      waiting.set(box, player);
    };

    const boxOf = (event: Event) =>
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(BOX)
        : null;

    const onOver = (event: PointerEvent) => {
      clearTimeout(timer);
      const box = boxOf(event);
      if (box && event.pointerType === "mouse") {
        timer = setTimeout(load, HOVER_MS, box);
      }
    };
    const onClick = (event: MouseEvent) => {
      const box = boxOf(event);
      if (!box || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      clearTimeout(timer);
      load(box);
      const player = waiting.get(box);
      if (!player) return;
      event.preventDefault();
      // The player may have started on hover. The first press gets a full wait.
      if (!("wait" in box.dataset)) player.wait();
      box.dataset.wait = "";
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
      for (const player of waiting.values()) player.remove();
    };
  }, []);
}
