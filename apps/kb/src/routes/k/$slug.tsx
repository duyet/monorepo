import { tw } from "@duyet/components/editorial/tw";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Tag } from "lucide-react";
import type { ReactElement } from "react";
import {
  getArticleBySlug,
  getLinkedArticles,
  resolveWikilinkHref,
} from "../../../lib/content";
import { buildKbGraph } from "../../../lib/graph";
import { markdownToHtml, preprocessObsidian } from "../../../lib/markdown";
import { SITE_DESCRIPTION, SITE_OG_IMAGE, siteUrl } from "../../../lib/site";
import { extractLocalGraph, LocalGraph } from "../../components/LocalGraph";

export const Route = createFileRoute("/k/$slug")({
  loader: async ({ params }) => {
    const article = getArticleBySlug(params.slug);
    if (!article) throw notFound();
    const html = await markdownToHtml(
      preprocessObsidian(article.raw, resolveWikilinkHref)
    );
    const linked = getLinkedArticles(params.slug);
    const localGraph = extractLocalGraph(buildKbGraph(), params.slug, 2);
    return { article, html, linked, localGraph };
  },
  head: ({ loaderData, params }) => {
    const article = loaderData?.article;
    const title = article?.title ?? "Article";
    // `summary` is typed as a string but is empty on articles with no summary,
    // and an empty og:description unfurls as a bare card — fall back to the site
    // description so every article has copy.
    const description = article?.summary || SITE_DESCRIPTION;
    return {
      meta: [
        {
          title: article
            ? `${article.title} | Knowledge Base | duyet.net`
            : "Article | Knowledge Base | duyet.net",
        },
        ...(article?.summary
          ? [{ name: "description", content: article.summary }]
          : []),
        // Overrides the root's og:* tags; the card itself is shared, so only
        // the identity tags change.
        ...ogMeta({
          url: siteUrl(`/k/${params.slug}`),
          title,
          description,
          image: SITE_OG_IMAGE,
          type: "article",
          imageAlt: title,
        }),
      ],
    };
  },
  component: ArticlePage,
});

function ArticlePage(): ReactElement {
  const { article, html, linked, localGraph } = Route.useLoaderData();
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
            <Link
              to="/c/$category"
              params={{ category: article.category }}
              className="hover:text-foreground transition-colors capitalize"
            >
              {article.category}
            </Link>{" "}
            / {article.slug}
          </p>

          {/* Header */}
          <h1 className={`${tw.pageTitle} !mb-3`}>
            {article.title}
          </h1>
          {article.summary && (
            <p className="text-muted-foreground leading-relaxed mb-4">
              {article.summary}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 mb-8 text-xs text-muted-foreground">
            {article.updated && <span>Updated {article.updated}</span>}
            {article.tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <Tag className="size-3" />
                {article.tags.map((tag) => (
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
              href={`/k/${article.slug}.md`}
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

          <div className="mt-8 pt-6 border-t border-border">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Back to KB
            </Link>
          </div>
        </article>

        {/* Sidebar — linked articles + local graph */}
        {hasSidebar && (
          <aside className="space-y-6">
            {linked.outgoing.length > 0 && (
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                  Links to
                </p>
                <ul className="space-y-2">
                  {linked.outgoing.map((a) => (
                    <li key={a.slug}>
                      <Link
                        to="/k/$slug"
                        params={{ slug: a.slug }}
                        className="text-sm hover:underline underline-offset-4 block"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {linked.incoming.length > 0 && (
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                  Linked from
                </p>
                <ul className="space-y-2">
                  {linked.incoming.map((a) => (
                    <li key={a.slug}>
                      <Link
                        to="/k/$slug"
                        params={{ slug: a.slug }}
                        className="text-sm hover:underline underline-offset-4 block"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <LocalGraph
              nodes={localGraph.nodes}
              edges={localGraph.edges}
              currentId={article.slug}
            />
          </aside>
        )}
      </div>
    </main>
  );
}
