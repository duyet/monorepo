import {
  type PostHeaderProps,
  PostMeta,
} from "@/src/routes/$year/$month/-post-meta";
import "./style.css";

/** The thumbnail has the title drawn in it, so its alt text is the `<h1>`. */
export function Header({ post, lang, hasEnglish }: PostHeaderProps) {
  return (
    <header className="pt-8">
      <h1 className="m-0 px-[var(--rd-pad)]">
        <img
          src={post.thumbnail}
          alt={post.title}
          width={1200}
          height={630}
          loading="eager"
          fetchPriority="high"
          className="mx-auto block h-auto w-[min(var(--post-wide),1200px)] rounded-[12px]"
        />
      </h1>
      <PostMeta
        post={post}
        lang={lang}
        hasEnglish={hasEnglish}
        className="mt-5 justify-center"
      />
    </header>
  );
}
