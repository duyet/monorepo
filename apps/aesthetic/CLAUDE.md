# CLAUDE.md — Aesthetic

Vintage pattern gallery for https://aesthetic.duyet.net (Pages project `duyet-aesthetic`).

- **Port**: 3013
- **Data**: `src/data/patterns.json` (rated catalog) + `src/data/sources.json` (seeds people contribute to)
- **Images**: `public/p/*.webp`, committed; never fetched at deploy time

## Pipeline

```bash
pnpm run pipeline collect   # Openverse + the Met (Wikimedia opt-in)
pnpm run pipeline hunt      # rotate queries for new finds
pnpm run pipeline x         # media from queued X posts
pnpm run pipeline rate      # score images, rebuild patterns.json
pnpm run pipeline submit <url>
pnpm run pipeline drop <id> # curate out an off-topic item
pnpm run pipeline status    # counts
```

`pipeline/items.json` is the raw catalog; ratings are cached there, so
`rate` only scores new items. Re-run `rate` after `drop`.

## MCP

`pnpm run mcp` starts a stdio MCP server (`mcp/server.ts`) with
`list_patterns`, `submit_source`, `list_accounts`.

X posts are queued in `sources.json` and harvested by `pipeline x` from public
embed mirrors. Direct image links are ingested by `pipeline collect`; other
links wait for review.

Keep both routes prerendered and static. Images and data are baked at build
time.

`pnpm run pull:anthropic` reads https://www.anthropic.com/, quantizes each
assets.claude.com image to five hex colors, and writes `src/data/anthropic.json`.
Palettes only: images stay in a temp directory and are not committed or served.
Re-run it when the public Anthropic page should refresh those code-art mixes.
