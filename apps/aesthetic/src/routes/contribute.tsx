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
          "Send a link, open a pull request, or submit over MCP to grow the vintage pattern archive.",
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
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-display text-4xl leading-[1.05] sm:text-5xl">
        Contribute
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
        One link is enough. Submissions land in{" "}
        <code className="break-words rounded bg-muted px-1 py-0.5 text-[0.85em]">
          src/data/sources.json
        </code>
        , get reviewed, then the pipeline collects and rates them.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <section className="rounded-lg border border-border bg-card p-5 md:col-span-2">
          <h2 className="font-display text-2xl">Send a link</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            An X post, a board, a museum page, or an image URL.
          </p>
          <label className="mt-4 block">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Link
            </span>
            <input
              value={link}
              onChange={(event) => setLink(event.target.value)}
              type="url"
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              placeholder="https://x.com/… or https://…/pattern.jpg"
              className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={link ? issueHref : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!link}
              className={`inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition ${
                link ? "hover:opacity-90" : "pointer-events-none opacity-40"
              }`}
            >
              Submit as GitHub issue ↗
            </a>
            <a
              href={SOURCES_EDIT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm transition hover:bg-muted"
            >
              Edit JSON ↗
            </a>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Issue needs a GitHub account; JSON edit opens a PR.
          </p>
        </section>

        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-display text-2xl">MCP</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A small stdio server for agents.
          </p>
          <ul className="mt-3 space-y-1 font-mono text-[11px] text-muted-foreground">
            <li>list_patterns</li>
            <li>submit_source</li>
            <li>list_accounts</li>
          </ul>
          <pre className="mt-3 overflow-x-auto rounded-md bg-muted p-3 text-[11px] leading-5">
            {`"aesthetic": {
  "command": "pnpm",
  "args": ["--filter", "aesthetic", "mcp"]
}`}
          </pre>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Catalog: <code>/data/patterns.json</code> ·{" "}
            <a href="/llms.txt" className="underline underline-offset-2">
              /llms.txt
            </a>
          </p>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl">Accounts</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {sourcesData.accounts.map((handle) => (
            <a
              key={handle}
              href={ACCOUNT_URL(handle)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs transition hover:border-foreground/40 hover:text-accent"
            >
              @{handle}
            </a>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">Queued</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Harvested by{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[0.85em]">
            pipeline x
          </code>
          . Each link opens the original.
        </p>
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">
          {sourcesData.xPosts.map((post) => (
            <li
              key={post.url}
              className="flex items-center justify-between gap-3 px-4 py-2.5"
            >
              <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
                @{post.account} · {post.url.split("/status/")[1]}
              </span>
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs underline underline-offset-2 hover:text-accent"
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
