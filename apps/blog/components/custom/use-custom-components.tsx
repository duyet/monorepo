import ErrorBoundary from "@duyet/components/ErrorBoundary";
import {
  type ComponentType,
  type ReactNode,
  type RefObject,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";

/**
 * Components made for one post. A folder here is one component:
 * `./<name>/index.tsx` with a default export. A post places it with
 *
 *   <div data-component="<name>">What to show without JavaScript.</div>
 *
 * Each folder is its own chunk (CSS too), fetched only by a page that names it.
 */
const LOADERS = import.meta.glob<{ default: ComponentType }>("./*/index.tsx");

interface Mount {
  slot: HTMLElement;
  Component: ComponentType;
}

/**
 * Fills the `data-component` slots inside `ref`. The slot keeps its fallback
 * until the chunk arrives, and for good if it never does. `body` is whatever
 * the article renders from, so a new body is scanned again.
 */
export function useCustomComponents(
  ref: RefObject<HTMLElement | null>,
  body: unknown
): ReactNode {
  const [mounts, setMounts] = useState<Mount[]>([]);

  useEffect(() => {
    let stale = false;
    const slots =
      ref.current?.querySelectorAll<HTMLElement>("[data-component]") ?? [];
    for (const slot of slots) {
      const name = slot.dataset.component;
      LOADERS[`./${name}/index.tsx`]?.().then(
        ({ default: Component }) => {
          if (stale) return;
          slot.replaceChildren();
          setMounts((mounts) => [...mounts, { slot, Component }]);
        },
        (error) => console.error(`Component ${name} did not load`, error)
      );
    }
    return () => {
      stale = true;
      setMounts((mounts) => (mounts.length > 0 ? [] : mounts));
    };
  }, [ref, body]);

  return mounts.map(({ slot, Component }, index) =>
    createPortal(
      <ErrorBoundary fallback={<p>This part of the post did not load.</p>}>
        <Component />
      </ErrorBoundary>,
      slot,
      String(index)
    )
  );
}
