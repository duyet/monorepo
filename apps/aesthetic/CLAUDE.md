# CLAUDE.md — Aesthetic

Vintage pattern gallery for https://aesthetic.duyet.net (Pages project `duyet-aesthetic`).

- **Port**: 3013
- **Data**: `src/data/patterns.json` (rated catalog) + `src/data/sources.json` (seeds people contribute to)
- **Images**: `public/p/*.webp`, committed; never fetched at deploy time

## Pipeline

```bash
pnpm run pipeline collect   # pull from Openverse, the Met, Wikimedia
pnpm run pipeline hunt      # rotate queries for new finds
pnpm run pipeline rate      # score images, rebuild patterns.json
pnpm run pipeline submit <url>
pnpm run pipeline drop <id> # curate out an off-topic item
```

`pipeline/items.json` is the raw catalog; ratings are cached there, so
`rate` only scores new items. Re-run `rate` after `drop`.

## MCP

`pnpm run mcp` starts a stdio MCP server (`mcp/server.ts`) with
`list_patterns`, `submit_source`, `list_accounts`.

X links cannot be harvested without a logged-in session; they stay queued in
`sources.json` and are shown on /contribute.

Keep both routes prerendered and static. Images and data are baked at build
time.
