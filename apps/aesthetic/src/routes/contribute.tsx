import { tw } from "@duyet/components/editorial/tw";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import sourcesData from "../data/sources.json";
import { ISSUE_URL, SITE_TITLE, SOURCES_EDIT_URL } from "../lib/site";

export const Route = createFileRoute("/contribute")({
  head: () => ({
    meta: [
      { title: `Contribute | ${SITE_TITLE}` },
      {
        name: "description",
        content:
          "Send a link, open a pull request, or submit over MCP to grow the collection.",
      },
    ],
  }),
  component: Page,
});

const ACCOUNT_URL = (handle: string) => `https://x.com/${handle}`;

function Page() {
  const [link, setLink] = useState("");

  const issueHref = `${ISSUE_URL}?title=${encodeURIComponent(
    `[aesthetic] submit: ${link || "<link>"}`
  )}&body=${encodeURIComponent(
    `Source link:\n${link}\n\nWhat is it (pattern, wallpaper, textile, background)?\n\nWhy it belongs:\n`
  )}&labels=aesthetic`;

  return (
    <div className="mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)] py-[clamp(2.5rem,6vw,4.5rem)] [&>*]:max-w-[68ch]">
      <h1 className={tw.pageTitle}>
        Contribute
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
        One link is enough. It lands in{" "}
        <code className="break-words rounded bg-muted px-1 py-0.5 text-[0.85em]">
          src/data/sources.json
        </code>
        , gets reviewed, then the pipeline collects and rates it.
      </p>

      <section className="mt-10">
        <h2 className={tw.secTitle}>Send a link</h2>
        <label className="mt-3 block">
          <span className="sr-only">Link</span>
          <input
            value={link}
            onChange={(event) => setLink(event.target.value)}
            type="url"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            placeholder="https://x.com/… or https://…/pattern.jpg"
            className="w-full rounded-md bg-muted px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/20"
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a
            href={link ? issueHref : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!link}
            className={`inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition ${
              link ? "hover:opacity-90" : "pointer-events-none opacity-40"
            }`}
          >
            GitHub issue ↗
          </a>
          <a
            href={SOURCES_EDIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Edit JSON ↗
          </a>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Issue needs a GitHub account; JSON edit opens a PR.
        </p>
      </section>

      <section className="mt-10">
        <h2 className={tw.secTitle}>MCP</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A small stdio server for agents:{" "}
          <span className="font-mono text-xs">list_patterns</span>,{" "}
          <span className="font-mono text-xs">submit_source</span>,{" "}
          <span className="font-mono text-xs">list_accounts</span>.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-md bg-muted p-3 text-[11px] leading-5">
          {`"aesthetic": {
  "command": "pnpm",
  "args": ["--filter", "aesthetic", "mcp"]
}`}
        </pre>
        <p className="mt-2 text-xs text-muted-foreground">
          Catalog:{" "}
          <a href="/llms.txt" className="underline underline-offset-2">
            /llms.txt
          </a>
        </p>
      </section>

      <section className="mt-10">
        <h2 className={tw.secTitle}>Accounts</h2>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {sourcesData.accounts.map((handle) => (
            <li key={handle}>
              <a
                href={ACCOUNT_URL(handle)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                @{handle}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className={tw.secTitle}>Queued</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Harvested by{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[0.85em]">
            pipeline x
          </code>
          . Each link opens the original.
        </p>
        <ul className="mt-2">
          {sourcesData.xPosts.map((post) => (
            <li
              key={post.url}
              className="flex items-center justify-between gap-3 py-1"
            >
              <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
                @{post.account} · {post.url.split("/status/")[1]}
              </span>
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Open ↗
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
