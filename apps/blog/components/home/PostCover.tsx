import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artFor } from "@duyet/components/art/arts";
import type { Post } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";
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
  post: Pick<Post, "slug" | "thumbnail">;
  size: CoverSize;
  loading?: "lazy" | "eager";
  className?: string;
}) {
  const thumbnail = post.thumbnail?.trim();
  const src = thumbnail ? coverUrl(thumbnail, size) : plateUrl(post.slug, size);
  const { broken, image } = useBrokenImage(src);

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
  return (
    <img
      {...image}
      src={src}
      alt=""
      loading={loading}
      className={cn("block bg-[var(--rd-surface)] object-cover", className)}
    />
  );
}
