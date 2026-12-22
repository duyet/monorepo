import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artFor } from "@duyet/components/art/arts";
import type { Post } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";

/** The post's own picture, or a drawn one that is always the same for it. */
export function PostCover({
  post,
  className,
}: {
  post: Pick<Post, "slug" | "thumbnail">;
  className?: string;
}) {
  const thumbnail = post.thumbnail?.trim();
  if (!thumbnail) {
    return (
      <ArtCanvas art={artFor(post.slug)} play="hover" className={className} />
    );
  }
  return (
    <img
      src={thumbnail}
      alt=""
      loading="lazy"
      className={cn("block object-cover object-top", className)}
    />
  );
}
