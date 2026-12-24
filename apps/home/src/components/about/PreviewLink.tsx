import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PROJECT_ART } from "../../data/project-art";
import { type StillSize, stillUrl } from "../../lib/stills";

/** The project's own drawing, with its mark in the middle. */
export function ProductPreview({
  name,
  size = "row",
}: {
  name: string;
  size?: StillSize;
}) {
  const { art, logo, plate } = PROJECT_ART[name];
  return (
    <span
      className="relative block aspect-[5/3] overflow-hidden"
      style={{ backgroundColor: art.base }}
    >
      <img
        src={stillUrl(art, size)}
        alt=""
        className="block size-full object-cover"
      />
      <img
        src={`/logos/${logo}`}
        alt=""
        className="absolute top-1/2 left-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 object-contain"
        style={plate ? { backgroundColor: plate } : undefined}
      />
    </span>
  );
}

const linkClass =
  "underline decoration-[var(--rd-text-4)] underline-offset-[3px] hover:decoration-[var(--rd-text)]";

/** A name in the sentence. Hover or focus shows a picture of the thing. */
export function PreviewLink({
  href,
  children,
  image,
  picture,
  caption,
  internal = false,
}: {
  href: string;
  children: ReactNode;
  image?: string;
  picture?: ReactNode;
  caption: string;
  internal?: boolean;
}) {
  const card = (
    <span className="invisible pointer-events-none absolute top-[calc(100%+6px)] left-0 z-30 w-60 border border-[var(--rd-border-2)] bg-[var(--rd-bg)] p-1.5 group-hover:visible group-hover:pointer-events-auto group-focus-within:visible group-focus-within:pointer-events-auto">
      {picture ?? (
        <img
          src={image}
          alt=""
          className="block aspect-[5/3] w-full object-cover"
        />
      )}
      <span className="mt-1.5 block text-[0.75rem] leading-[1.35] text-[var(--rd-text-3)]">
        {caption}
      </span>
    </span>
  );
  return (
    <span className="group relative inline">
      {internal ? (
        <Link to={href} className={linkClass}>
          {children}
        </Link>
      ) : (
        <a href={href} className={linkClass} target="_blank" rel="noreferrer">
          {children}
        </a>
      )}
      {card}
    </span>
  );
}
