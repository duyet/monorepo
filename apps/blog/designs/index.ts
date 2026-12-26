import type { ComponentType, ReactNode } from "react";
import type { PostHeaderProps } from "@/src/routes/$year/$month/-post-meta";

/**
 * A look made for one post. A folder here is one design: `./<name>/index.tsx`.
 * A post picks it with `design: <name>` in its frontmatter, and `.post-reader`
 * gets `data-design="<name>"` for the CSS.
 *
 * Designs load with the page, not after it, so the header is in the static
 * HTML. Keep them small. Heavy demos go in `components/custom`.
 */
export interface PostDesign {
  /** Takes the place of the title, metadata and cover at the top. */
  Header?: ComponentType<PostHeaderProps>;
  /** Frames the post's picture wherever it is listed. */
  Cover?: ComponentType<PostCoverProps>;
}

export interface PostCoverProps {
  title: string;
  className?: string;
  /** The picture itself. */
  children: ReactNode;
}

const DESIGNS = import.meta.glob<PostDesign>("./*/index.tsx", { eager: true });

export function postDesign(name: string | undefined): PostDesign | undefined {
  return name ? DESIGNS[`./${name}/index.tsx`] : undefined;
}
