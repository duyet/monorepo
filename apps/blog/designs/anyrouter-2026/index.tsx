import { isValidElement, type PointerEvent } from "react";
import {
  type PostHeaderProps,
  PostMeta,
} from "@/src/routes/$year/$month/-post-meta";
import type { PostCoverProps } from "../index";
import "../../components/custom/prompt-deck/style.css";
import "./style.css";

/** The title as set over the picture. The last word, the year, is large. */
function Title({ title }: { title: string }) {
  const split = title.lastIndexOf(" ") + 1;
  return (
    <>
      {title.slice(0, split)}
      <span>{title.slice(split)}</span>
    </>
  );
}

/** Where the pointer is over the picture, for the styles to follow. */
function follow(event: PointerEvent<HTMLDivElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  const { style } = event.currentTarget;
  style.setProperty("--mx", `${x * 100}%`);
  style.setProperty("--my", `${y * 100}%`);
  style.setProperty("--px", String(x * 2 - 1));
  style.setProperty("--py", String(y * 2 - 1));
}

/** The picture goes back to rest; the light fades where it was. */
function rest(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty("--px");
  event.currentTarget.style.removeProperty("--py");
}

/** In lists. The list already names the post, so this title is decoration. */
export function Cover({ title, className, children }: PostCoverProps) {
  return (
    <div
      className={`ar26-cover ${className ?? ""}`}
      onPointerMove={follow}
      onPointerLeave={rest}
    >
      {children}
      {isValidElement<{ src: string }>(children) ? (
        <img
          className="ar26-lens"
          src={children.props.src}
          alt=""
          loading="lazy"
        />
      ) : null}
      <div className="ar26-cover-title" aria-hidden="true">
        <Title title={title} />
      </div>
    </div>
  );
}

export function Header({ post, lang, hasEnglish }: PostHeaderProps) {
  return (
    <header className="pt-8">
      <div className="px-[var(--rd-pad)]">
        <div
          className="ar26-cover is-header"
          onPointerMove={follow}
          onPointerLeave={rest}
        >
          <img
            src={post.thumbnail}
            alt=""
            width={1200}
            height={630}
            loading="eager"
            fetchPriority="high"
          />
          <img className="ar26-lens" src={post.thumbnail} alt="" />
          <h1 className="ar26-cover-title">
            <Title title={post.title} />
          </h1>
        </div>
      </div>
      <PostMeta
        post={post}
        lang={lang}
        hasEnglish={hasEnglish}
        className="mt-5 justify-center"
      />
    </header>
  );
}
