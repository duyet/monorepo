import {
  type PostHeaderProps,
  PostMeta,
} from "@/src/routes/$year/$month/-post-meta";
import "./style.css";
import { useBloodVideos } from "./videos";

const TITLE_FONT =
  "https://fonts.googleapis.com/css2?family=Anton&display=swap";

export function Header({ post, lang, hasEnglish }: PostHeaderProps) {
  useBloodVideos();
  return (
    <header className="blood-header">
      {/* `precedence` puts it in <head>. A plain link breaks hydration. */}
      <link rel="stylesheet" href={TITLE_FONT} precedence="default" />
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
