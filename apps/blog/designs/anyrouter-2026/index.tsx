import {
  type PostHeaderProps,
  PostMeta,
} from "@/src/routes/$year/$month/-post-meta";
import "./style.css";

/** The title is set over the picture. The last word, the year, is large. */
export function Header({ post, lang, hasEnglish }: PostHeaderProps) {
  const split = post.title.lastIndexOf(" ") + 1;

  return (
    <header className="pt-8">
      <div className="px-[var(--rd-pad)]">
        <div className="ar26-cover">
          <img
            src={post.thumbnail}
            alt=""
            width={1200}
            height={630}
            loading="eager"
            fetchPriority="high"
          />
          <h1>
            {post.title.slice(0, split)}
            <span>{post.title.slice(split)}</span>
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
