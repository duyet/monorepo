import { PostCover } from "@/components/home/PostCover";
import { useBrokenImage } from "@/lib/hooks/use-broken-image";
import { tw } from "@/lib/tw";
import { type PostHeaderProps, PostMeta } from "./-post-meta";

const heroMediaClass = "mt-6 block h-auto w-full";

export function PostHero({ post, lang, hasEnglish }: PostHeaderProps) {
  const { broken, image } = useBrokenImage(post.thumbnail);

  return (
    <header className="pt-12">
      <h1
        className={`${tw.wrap} ${tw.pageTitle} text-left min-[45rem]:text-center`}
      >
        {post.title}
      </h1>

      <PostMeta post={post} lang={lang} hasEnglish={hasEnglish} />

      <div className={tw.wrap}>
        {post.video ? (
          <video
            src={post.video}
            autoPlay
            muted
            loop
            playsInline
            poster={post.thumbnail}
            className={heroMediaClass}
          />
        ) : post.thumbnail && !broken ? (
          <img
            {...image}
            src={post.thumbnail}
            alt={post.title}
            width={1024}
            height={576}
            loading="eager"
            className={heroMediaClass}
          />
        ) : (
          <PostCover
            post={post}
            size="lead"
            className="mt-6 aspect-[5/2] w-full"
          />
        )}
      </div>
    </header>
  );
}
