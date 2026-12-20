#!/usr/bin/env tsx
/**
 * Minimal stdio MCP server for the aesthetic archive.
 *
 * Tools:
 *   list_patterns  – read the rated catalog
 *   submit_source  – append a link to src/data/sources.json
 *   list_accounts  – the X accounts and queued posts
 *
 * Run with `pnpm --filter aesthetic mcp`. Wire it into an agent with:
 *   { "command": "pnpm", "args": ["--filter", "aesthetic", "mcp"] }
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourcesPath = join(appDir, "src", "data", "sources.json");
const patternsPath = join(appDir, "src", "data", "patterns.json");

interface SourcesFile {
  xPosts: { url: string; account: string }[];
  accounts: string[];
  queries: string[];
  images: { url: string; title?: string }[];
}

interface RpcRequest {
  jsonrpc: "2.0";
  id?: number | string;
  method: string;
  params?: Record<string, unknown>;
}

function readSources(): SourcesFile {
  return JSON.parse(readFileSync(sourcesPath, "utf-8")) as SourcesFile;
}

function writeSources(sources: SourcesFile) {
  writeFileSync(sourcesPath, `${JSON.stringify(sources, null, 2)}\n`);
}

const TOOLS = [
  {
    name: "list_patterns",
    description:
      "List rated patterns from the archive, highest score first. Returns id, title, score, tags, palette, source and image path.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max results (default 20)." },
        min_score: {
          type: "number",
          description: "Only patterns rated at least this (0-100).",
        },
        tag: { type: "string", description: "Filter by tag, e.g. floral." },
      },
    },
  },
  {
    name: "submit_source",
    description:
      "Submit a link to grow the archive: an X post, a museum page, a board, or a direct image URL. X links are queued in sources.json; image URLs are queued for the collector.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "The link to submit." },
        note: { type: "string", description: "Optional reason or title." },
      },
      required: ["url"],
    },
  },
  {
    name: "list_accounts",
    description: "List the X accounts worth following and the queued X posts.",
    inputSchema: { type: "object", properties: {} },
  },
];

function listPatterns(args: Record<string, unknown>) {
  if (!existsSync(patternsPath)) return { patterns: [], total: 0 };
  const data = JSON.parse(readFileSync(patternsPath, "utf-8")) as {
    patterns: {
      id: string;
      title: string;
      image: string;
      rating: { score: number };
      tags: string[];
      palette: string[];
      source: { name: string; url: string; license?: string };
    }[];
  };
  const requestedLimit = Number(args.limit ?? 20);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(100, Math.max(1, Math.floor(requestedLimit)))
    : 20;
  const requestedScore = Number(args.min_score ?? 0);
  const minScore = Number.isFinite(requestedScore)
    ? Math.min(100, Math.max(0, requestedScore))
    : 0;
  const tag = typeof args.tag === "string" ? args.tag.toLowerCase() : null;
  const patterns = data.patterns
    .filter((p) => p.rating.score >= minScore)
    .filter((p) => !tag || p.tags.some((t) => t.toLowerCase() === tag))
    .slice(0, limit)
    .map((p) => ({
      id: p.id,
      title: p.title,
      score: p.rating.score,
      tags: p.tags,
      palette: p.palette,
      image: p.image,
      source: p.source,
    }));
  return { total: data.patterns.length, returned: patterns.length, patterns };
}

function submitSource(args: Record<string, unknown>) {
  const url = typeof args.url === "string" ? args.url.trim() : "";
  if (!/^https?:\/\//.test(url)) {
    throw new Error("url must be an http(s) link");
  }
  const sources = readSources();
  const xMatch =
    /^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/.exec(
      url
    );
  if (xMatch) {
    const account = xMatch[1];
    const exists = sources.xPosts.some((post) => post.url === url);
    if (!exists) sources.xPosts.push({ url, account });
    if (!sources.accounts.includes(account)) sources.accounts.push(account);
    writeSources(sources);
    return {
      status: exists ? "already queued" : "queued X post",
      account,
      note:
        typeof args.note === "string"
          ? args.note
          : "X images need a logged-in collector; the post link is kept.",
    };
  }

  const exists = sources.images.some((image) => image.url === url);
  if (!exists) {
    sources.images.push({
      url,
      title: typeof args.note === "string" ? args.note : undefined,
    });
    writeSources(sources);
  }
  return {
    status: exists ? "already queued" : "queued link",
    url,
    next: "Run `pnpm --filter aesthetic pipeline collect` to ingest queued image links after review.",
  };
}

function listAccounts() {
  const sources = readSources();
  return {
    accounts: sources.accounts.map((handle) => ({
      handle,
      url: `https://x.com/${handle}`,
    })),
    queuedXPosts: sources.xPosts,
    queries: sources.queries,
  };
}

function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "list_patterns":
      return listPatterns(args);
    case "submit_source":
      return submitSource(args);
    case "list_accounts":
      return listAccounts();
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function respond(message: Record<string, unknown>) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function handle(request: RpcRequest) {
  const { id, method, params } = request;
  // Notifications have no id and never get a response.
  if (id === undefined) return;

  try {
    switch (method) {
      case "initialize":
        respond({
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion:
              (params?.protocolVersion as string) ?? "2025-06-18",
            capabilities: { tools: {} },
            serverInfo: { name: "aesthetic-archive", version: "0.1.0" },
          },
        });
        return;
      case "ping":
        respond({ jsonrpc: "2.0", id, result: {} });
        return;
      case "tools/list":
        respond({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
        return;
      case "tools/call": {
        const name = String(params?.name ?? "");
        const args = (params?.arguments as Record<string, unknown>) ?? {};
        try {
          const result = callTool(name, args);
          respond({
            jsonrpc: "2.0",
            id,
            result: {
              content: [
                { type: "text", text: JSON.stringify(result, null, 2) },
              ],
            },
          });
        } catch (error) {
          respond({
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [
                {
                  type: "text",
                  text: (error as Error).message ?? "Tool failed",
                },
              ],
            },
          });
        }
        return;
      }
      default:
        respond({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        });
    }
  } catch (error) {
    respond({
      jsonrpc: "2.0",
      id,
      error: { code: -32603, message: (error as Error).message },
    });
  }
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    respond({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Parse error" },
    });
    return;
  }
  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed) ||
    typeof (parsed as { method?: unknown }).method !== "string"
  ) {
    respond({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32600, message: "Invalid Request" },
    });
    return;
  }
  handle(parsed as RpcRequest);
});
