import { tw } from "@duyet/components/editorial/tw";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Tag } from "lucide-react";
import type { ReactElement } from "react";
import {
  getLinkedArticles,
  getMemoryBySlug,
  resolveWikilinkHref,
} from "../../../lib/content";
import { buildKbGraph } from "../../../lib/graph";
import { markdownToHtml, preprocessObsidian } from "../../../lib/markdown";
import { SITE_DESCRIPTION, SITE_OG_IMAGE, siteUrl } from "../../../lib/site";
import { extractLocalGraph, LocalGraph } from "../../components/LocalGraph";

export const Route = createFileRoute("/m/$slug")({
  loader: async ({ params }) => {
    const note = getMemoryBySlug(params.slug);
    if (!note) throw notFound();
    const html = await markdownToHtml(
      preprocessObsidian(note.raw, resolveWikilinkHref)
    );
    const linked = getLinkedArticles(params.slug);
    const localGraph = extractLocalGraph(buildKbGraph(), params.slug, 2);
    return { note, html, linked, localGraph };
  },
  head: ({ loaderData, params }) => {
    const note = loaderData?.note;
    const title = note?.title ?? "Memory Note";
    // `description` is empty on notes without one; an empty og:description
    // unfurls as a bare card, so fall back to the site description.
    const description = note?.description || SITE_DESCRIPTION;
    return {
      meta: [
        {
          title: note
            ? `${note.title} | Memory | Knowledge Base | duyet.net`
            : "Memory Note | Knowledge Base | duyet.net",
        },
        ...(note?.description
          ? [{ name: "description", content: note.description }]
          : []),
        // Overrides the root's og:* tags; the card itself is shared, so only
        // the identity tags change.
        ...ogMeta({
          url: siteUrl(`/m/${params.slug}`),
          title,
          description,
          image: SITE_OG_IMAGE,
          type: "article",
          imageAlt: title,
        }),
      ],
    };
  },
  component: MemoryNotePage,
});

function MemoryNotePage(): ReactElement {
  const { note, html, linked, localGraph } = Route.useLoaderData();
  const hasLinks = linked.outgoing.length > 0 || linked.incoming.length > 0;
  const hasSidebar = hasLinks || localGraph.nodes.length > 1;

  return (
    <main className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] py-[clamp(2.5rem,6vw,4.5rem)]">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_220px] gap-10">
        {/* Main content */}
        <article>
          {/* Breadcrumb */}
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">
            <Link to="/" className="hover:text-foreground transition-colors">
              KB
            </Link>{" "}
            /{" "}
            <Link to="/m" className="hover:text-foreground transition-colors">
              Memory
            </Link>{" "}
            / {note.slug}
          </p>

          {/* Header */}
          <h1 className={`${tw.pageTitle} !mb-3`}>
            {note.title}
          </h1>
          {note.description && (
            <p className="text-muted-foreground leading-relaxed mb-4">
              {note.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 mb-8 text-xs text-muted-foreground">
            <span className="border border-primary/30 rounded px-1.5 py-0.5 text-primary capitalize">
              {note.memoryType}
            </span>
            {note.updated && <span>Updated {note.updated}</span>}
            {note.timestamp && note.timestamp !== note.updated && (
              <span>Timestamp {note.timestamp}</span>
            )}
            {note.tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <Tag className="size-3" />
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-border rounded px-1.5 py-0.5"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <a
              href={`/m/${note.slug}.md`}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              raw .md
              <ExternalLink className="size-3" />
            </a>
          </div>

          {/* Rendered markdown */}
          <div
            className="typeset typeset-kb max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {/* Sources */}
          {note.sources.length > 0 && (
            <div className="mt-6 pt-4 border-t border-border">
              <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">
                Sources
              </p>
              <ul className="space-y-1">
                {note.sources.map((src) => (
                  <li key={src}>
                    <a
                      href={src}
                      className="text-xs text-primary hover:underline underline-offset-4 break-all"
                    >
                      {src}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-border">
            <Link
              to="/m"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Back to Memory
            </Link>
          </div>
        </article>

        {/* Sidebar — linked content + local graph */}
        {hasSidebar && (
          <aside className="space-y-6">
            {linked.outgoing.length > 0 && (
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                  Related
                </p>
                <ul className="space-y-2">
                  {linked.outgoing.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={"memoryType" in item ? "/m/$slug" : "/k/$slug"}
                        params={{ slug: item.slug }}
                        className="text-sm hover:underline underline-offset-4 block"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {linked.incoming.length > 0 && (
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                  Referenced by
                </p>
                <ul className="space-y-2">
                  {linked.incoming.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={"memoryType" in item ? "/m/$slug" : "/k/$slug"}
                        params={{ slug: item.slug }}
                        className="text-sm hover:underline underline-offset-4 block"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <LocalGraph
              nodes={localGraph.nodes}
              edges={localGraph.edges}
              currentId={note.slug}
            />
          </aside>
        )}
      </div>
    </main>
  );
}
