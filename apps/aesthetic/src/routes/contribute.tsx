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
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
        Contribute
      </p>
      <h1 className="font-display mt-4 text-4xl leading-[1.05] sm:text-5xl">
        Help the archive grow
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
        Every submission lands in{" "}
        <code className="break-words rounded bg-muted px-1 py-0.5 text-[0.85em]">
          apps/aesthetic/src/data/sources.json
        </code>
        , gets reviewed, and is then collected and rated by the pipeline. Send
        one link or a whole account.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <section className="rounded-lg border border-border bg-card p-5 md:col-span-2">
          <h2 className="font-display text-2xl">Send a link</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            An X post, a Pinterest board, a museum page, or a direct image URL.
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
              Edit sources.json ↗
            </a>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            The issue form needs a GitHub account. The JSON edit opens a pull
            request directly, which is fastest if you already have the links in
            hand.
          </p>
        </section>

        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-display text-2xl">Or let an agent do it</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The app ships a small MCP server (stdio) with three tools:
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
            Agents can also read the rated catalog at{" "}
            <code>/data/patterns.json</code> and the contract in{" "}
            <a href="/llms.txt" className="underline underline-offset-2">
              /llms.txt
            </a>
            .
          </p>
        </section>
      </div>

      <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl">Accounts worth following</h2>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {sourcesData.accounts.length} handles
          </span>
        </div>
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
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl">Queued from X</h2>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {sourcesData.xPosts.length} posts
          </span>
        </div>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          These are the posts you sent in. Their media is harvested by{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[0.85em]">
            pipeline x
          </code>{" "}
          through public embed mirrors; each link below points at the original.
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
