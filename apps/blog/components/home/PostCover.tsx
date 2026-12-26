import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artFor } from "@duyet/components/art/arts";
import type { Post } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";
import { postDesign } from "@/designs";
import { type CoverSize, coverUrl, plateUrl } from "@/lib/covers";
import { useBrokenImage } from "@/lib/hooks/use-broken-image";

/**
 * The post's own cover, or its plate when it has none. A picture that does not
 * load gives way to art drawn in the browser.
 */
export function PostCover({
  post,
  size,
  loading = size === "row" ? "lazy" : "eager",
  className,
}: {
  post: Pick<Post, "slug" | "thumbnail" | "title" | "design">;
  size: CoverSize;
  loading?: "lazy" | "eager";
  className?: string;
}) {
  const thumbnail = post.thumbnail?.trim();
  const src = thumbnail ? coverUrl(thumbnail, size) : plateUrl(post.slug, size);
  const { broken, image } = useBrokenImage(src);
  const Cover = postDesign(post.design)?.Cover;

  if (broken) {
    return (
      <ArtCanvas
        art={artFor(post.slug)}
        play={size === "row" ? "never" : "always"}
        zoom={size === "row" ? 2 : 1}
        className={className}
      />
    );
  }
  const picture = (
    <img
      {...image}
      src={src}
      alt=""
      loading={loading}
      className={cn(
        "block bg-[var(--rd-surface)] object-cover",
        !Cover && className
      )}
    />
  );
  if (!Cover) return picture;
  return (
    <Cover title={post.title} className={className}>
      {picture}
    </Cover>
  );
}
