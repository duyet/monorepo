import {
  type PostHeaderProps,
  PostMeta,
} from "@/src/routes/$year/$month/-post-meta";
import type { PostCoverProps } from "../index";
import "../../components/custom/agent-loop/style.css";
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

/** In lists. The list already names the post, so this title is decoration. */
export function Cover({ title, className, children }: PostCoverProps) {
  return (
    <div className={`ar26-cover ${className ?? ""}`}>
      {children}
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
        <div className="ar26-cover is-header">
          <img
            src={post.thumbnail}
            alt=""
            width={1200}
            height={630}
            loading="eager"
            fetchPriority="high"
          />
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
