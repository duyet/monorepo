import {
  readSubscribed,
  SubscribeCapture,
} from "@duyet/components/subscribe/SubscribeCapture";
import type { Post, Series } from "@duyet/interfaces";
import { cn } from "@duyet/libs/utils";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { childParams, postParams } from "@/lib/post-params";
import { buildTree } from "@/lib/post-tree";
import { tw } from "@/lib/tw";
import { Discussion } from "./-discussion";
import type { LoadedPost } from "./-types";

export function PostFooter({
  post,
  series,
  related,
}: {
  post: LoadedPost;
  series: Series | null;
  related: Post[];
}) {
  // One entry is only the first publish, which the date already says.
  const hasChangelog = (post.changelog?.length ?? 0) > 1;
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    setSubscribed(readSubscribed());
  }, []);

  return (
    <div
      id="post-footer"
      className="mx-auto mt-12 max-w-[var(--rd-maxw)] px-[var(--rd-pad)]"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
        {/* Changelog */}
        {hasChangelog && post.changelog && (
          <div>
            <p className={`${tw.secTitle} mb-3`}>Changelog</p>
            <ol className="m-0 list-none p-0">
              {post.changelog.map((entry, index) => (
                <li key={entry.date} className="relative pb-4 pl-5 last:pb-0">
                  {index < (post.changelog?.length ?? 0) - 1 ? (
                    <span
                      aria-hidden
                      className="absolute top-[0.65rem] -bottom-[0.65rem] left-[3px] w-px bg-[var(--rd-text-4)]"
                    />
                  ) : null}
                  <span
                    aria-hidden
                    className="absolute top-[0.4rem] left-0 z-10 size-[7px] rounded-full bg-[var(--rd-text)]"
                  />
                  <span className="font-mono text-[12px] text-[var(--rd-text-3)] tabular-nums">
                    {entry.date}
                  </span>
                  <p className="mt-1 text-[13.5px] text-[var(--rd-text-2)] leading-snug">
                    {entry.note}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Series */}
        {series &&
          (() => {
            const tree = buildTree(series.posts);
            const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
              () => {
                // Only expand the node containing the current page
                const initial = new Set<string>();
                for (const node of tree) {
                  if (node.children.some((child) => child.slug === post.slug)) {
                    initial.add(node.post.slug);
                    break;
                  }
                }
                return initial;
              }
            );

            const toggleNode = (slug: string) => {
              setExpandedNodes((prev) => {
                const next = new Set(prev);
                if (next.has(slug)) {
                  next.delete(slug);
                } else {
                  next.add(slug);
                }
                return next;
              });
            };

            return (
              <div>
                <p className={`${tw.secTitle} mb-2`}>
                  <Link
                    to="/series/$slug/"
                    params={{ slug: series.slug }}
                    className="text-inherit no-underline decoration-[var(--rd-text-4)] underline-offset-[3px] hover:underline"
                  >
                    Part of the series: {series.name}
                  </Link>
                </p>
                <ul className="flex flex-col gap-1">
                  {tree.map((node, i) => {
                    const isCurrentParent =
                      node.post.slug === post.slug ||
                      (!post.parent &&
                        node.post.slug === post.slug.replace(/\/$/, ""));
                    const hasChildren = node.children.length > 0;
                    const isExpanded = expandedNodes.has(node.post.slug);

                    return (
                      <li key={node.post.slug}>
                        <div className="flex items-center">
                          <Link
                            to="/$year/$month/$slug/"
                            params={postParams(node.post)}
                            className={cn(
                              "no-underline text-inherit -ml-1.5 flex items-center gap-2 px-1.5 py-1 transition-colors flex-1",
                              isCurrentParent
                                ? "bg-[var(--rd-surface)] font-medium"
                                : "hover:bg-[var(--rd-surface)]"
                            )}
                          >
                            <span className="font-mono text-[13px] text-[var(--rd-text-3)] tabular-nums w-[22px] shrink-0">
                              {String(i + 1).padStart(2, "0")}.
                            </span>
                            <span className="text-[14px]">
                              {node.post.title}
                            </span>
                          </Link>
                          {hasChildren && (
                            <button
                              onClick={() => toggleNode(node.post.slug)}
                              className="ml-1 p-1 hover:bg-[var(--rd-surface-2)] transition-colors text-[var(--rd-text-3)] hover:text-[var(--rd-text)]"
                              aria-label={isExpanded ? "Collapse" : "Expand"}
                            >
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={`transition-transform ${isExpanded ? "rotate-90" : ""}`}
                              >
                                <polyline points="9 18 15 12 9 6" />
                              </svg>
                            </button>
                          )}
                        </div>

                        {hasChildren && isExpanded && (
                          <ul className="ml-[14px] mt-0 flex flex-col gap-0 pl-4">
                            {node.children.map((child) => {
                              const isCurrent = child.slug === post.slug;
                              return (
                                <li key={child.slug} className="relative">
                                  <Link
                                    to="/$year/$month/$slug/$child/"
                                    params={childParams(child)}
                                    className={cn(
                                      "no-underline text-inherit -ml-1.5 flex items-center gap-2 px-1.5 py-0.5 transition-colors",
                                      isCurrent
                                        ? "bg-[var(--rd-surface)] font-medium"
                                        : "hover:bg-[var(--rd-surface-2)] text-[var(--rd-text-2)]"
                                    )}
                                  >
                                    <span className="text-[13.5px]">
                                      {child.title}
                                    </span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })()}

        {/* Related */}
        {related.length > 0 && (
          <div>
            <p className={`${tw.secTitle} mb-2`}>Related</p>
            <div className="rd-rows">
              {related.map((relPost) => {
                const [, year, month, slug] = relPost.slug.split("/");
                const yr = new Date(relPost.date).getFullYear();
                return (
                  <Link
                    key={relPost.slug}
                    to="/$year/$month/$slug/"
                    params={{ year, month, slug }}
                    className="rd-row cursor-pointer no-underline text-inherit px-2"
                    style={{ gridTemplateColumns: "auto 1fr auto" }}
                  >
                    <span className={`${tw.rowLead} shrink-0`}>{yr}</span>
                    <span className="truncate">
                      <span className="text-[0.9375rem]">{relPost.title}</span>
                    </span>
                    <span className={`${tw.label} ml-2 shrink-0`}>
                      {relPost.category}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {!subscribed && (
          <SubscribeCapture
            source="blog"
            variant="inline"
            onSubscribed={() => setSubscribed(true)}
          />
        )}
      </div>
      <Discussion hackerNews={post.hackerNews} x={post.x} />
      <p className="mt-8 mb-0 text-[13px] text-[var(--rd-text-3)]">
        Follow{" "}
        <a
          href="https://x.com/_duyet"
          className="underline underline-offset-[3px]"
          target="_blank"
          rel="noopener noreferrer"
        >
          @_duyet
        </a>{" "}
        on X for more.
      </p>
    </div>
  );
}
