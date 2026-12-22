import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artFor } from "@duyet/components/art/arts";
import type { Post } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";
import { type CoverSize, coverUrl } from "@/lib/covers";
import { useBrokenImage } from "@/lib/hooks/use-broken-image";

/**
 * The post's own cover. A post without one, or with one that no longer loads,
 * gets a drawn picture that is always the same for it.
 */
export function PostCover({
  post,
  size,
  className,
}: {
  post: Pick<Post, "slug" | "thumbnail">;
  size: CoverSize;
  className?: string;
}) {
  const { broken, image } = useBrokenImage();
  const thumbnail = post.thumbnail?.trim();

  if (!thumbnail || broken) {
    return (
      <ArtCanvas
        art={artFor(post.slug)}
        play={size === "row" ? "never" : "always"}
        zoom={size === "row" ? 2 : 1}
        className={className}
      />
    );
  }
  return (
    <img
      {...image}
      src={coverUrl(thumbnail, size)}
      alt=""
      loading={size === "row" ? "lazy" : "eager"}
      className={cn("block bg-[var(--rd-surface)] object-cover", className)}
    />
  );
}
