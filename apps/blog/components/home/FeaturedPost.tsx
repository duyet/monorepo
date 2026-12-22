import { BlockText, block } from "@duyet/components/editorial/Block";
import type { Post } from "@duyet/interfaces";
import { dateFormat } from "@duyet/libs/date";
import { Link } from "@tanstack/react-router";
import { PostCover } from "@/components/post/PostCover";
import { postParams } from "@/lib/post-params";

/** The newest post, as the big block of a `Blocks` wall. */
function FeaturedPost({ post }: { post: Post }) {
  return (
    <Link
      {...block({ span: 4, className: "row-span-2 gap-0 p-0" })}
      to="/$year/$month/$slug/"
      params={postParams(post)}
    >
      <PostCover post={post} className="h-0 min-h-48 w-full grow sm:min-h-60" />
      <span className="block p-5">
        <BlockText
          as="h2"
          size="lg"
          label={`${dateFormat(new Date(post.date), "dd MMM")} · ${post.category}`}
          title={post.title}
          note={
            post.excerpt ? (
              <span className="line-clamp-2">{post.excerpt}</span>
            ) : undefined
          }
        />
      </span>
    </Link>
  );
}

export { FeaturedPost };
