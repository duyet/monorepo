import {
  type PostHeaderProps,
  PostMeta,
} from "@/src/routes/$year/$month/-post-meta";
import "./style.css";

export function Header({ post, lang, hasEnglish }: PostHeaderProps) {
  return (
    <header className="blood-header">
      <div className="mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)]">
        <h1 className="blood-title">
          {post.title}
          <span className="blood-cursor" aria-hidden="true" />
        </h1>
      </div>
      <PostMeta
        post={post}
        lang={lang}
        hasEnglish={hasEnglish}
        className="mt-7 min-[45rem]:justify-start"
      />
    </header>
  );
}
