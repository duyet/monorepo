import { tw } from "@duyet/components/editorial/tw";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getAllArticles, getAllInbox, getAllMemory } from "../../lib/content";
import type { SearchKind } from "../../lib/search";
import { buildSearchIndex } from "../../lib/search-index";
import { SITE_OG_IMAGE, siteUrl } from "../../lib/site";
import { KbSearch } from "../components/KbSearch";

type SearchParams = {
  q?: string;
  kind?: SearchKind;
};

const SEARCH_TITLE = "Search";
const SEARCH_DESCRIPTION =
  "Search memory notes, articles, and daily inbox on kb.duyet.net.";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    q: typeof search.q === "string" ? search.q : undefined,
    kind:
      search.kind === "memory" ||
      search.kind === "article" ||
      search.kind === "daily"
        ? search.kind
        : undefined,
  }),
  loader: () => {
    const docs = buildSearchIndex(
      getAllArticles(),
      getAllMemory(),
      getAllInbox()
    );
    return { docs, count: docs.length };
  },
  head: () => ({
    meta: [
      { title: `${SEARCH_TITLE} | Knowledge Base | duyet.net` },
      { name: "description", content: SEARCH_DESCRIPTION },
      ...ogMeta({
        url: siteUrl("/search"),
        title: `${SEARCH_TITLE} | Knowledge Base`,
        description: SEARCH_DESCRIPTION,
        image: SITE_OG_IMAGE,
        imageAlt: `${SEARCH_TITLE} | Knowledge Base`,
      }),
    ],
    links: [{ rel: "canonical", href: siteUrl("/search") }],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { docs, count } = Route.useLoaderData();

  return (
    <main className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-12">
      <div className="mb-8">
        <p className="text-[0.8125rem] text-muted-foreground mb-1">
          <Link to="/" className="hover:text-foreground transition-colors">
            KB
          </Link>{" "}
          / Search
        </p>
        <h1 className={`${tw.pageTitle} !mb-2`}>Search</h1>
        <p className="text-muted-foreground text-sm">
          {count} notes and articles. Query is in the URL so you can share it.
        </p>
      </div>
      <KbSearch docs={docs} />
    </main>
  );
}
