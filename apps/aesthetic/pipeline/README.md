# Aesthetic pipeline

Collects vintage patterns from open collections and the seeded X posts,
scores them, and bakes the result into the static gallery.

```
pnpm --filter aesthetic pipeline status          # counts
pnpm --filter aesthetic pipeline collect         # Openverse + the Met (Wikimedia opt-in)
pnpm --filter aesthetic pipeline hunt            # rotate queries, find new items
pnpm --filter aesthetic pipeline x               # media from src/data/sources.json xPosts
pnpm --filter aesthetic pipeline rate            # score + write patterns.json
pnpm --filter aesthetic pipeline submit <url>    # queue a link
pnpm --filter aesthetic pipeline drop <id...>    # curate out an item
```

- `collect --source=met,wikimedia --per-query=4 --max-images=18 --queries="textile pattern"`
  narrows a run. Wikimedia is excluded by default.
- `hunt` advances `state.json` so successive runs cover different queries.
- `rate` caches scores in `items.json`; only new items are analyzed.
- Images: `public/p/<id>.webp` (1600 px) and `<id>-thumb.webp` (480 px).
- Dedupe: source URL, exact bytes, and a 64-bit perceptual hash.

## Where contributions go

`src/data/sources.json` is the single reviewable inbox:

```json
{
  "xPosts": [{ "url": "https://x.com/user/status/123", "account": "user" }],
  "accounts": ["user"],
  "queries": ["art nouveau pattern"],
  "images": [{ "url": "https://example.com/pattern.jpg", "title": "optional" }]
}
```

- `xPosts` are harvested by `pipeline x` (via public embed mirrors).
- `images` with a direct image URL are ingested by `collect`; other links
  wait for review.
- `queries` feed `collect` and `hunt`.

People can submit through the site's GitHub issue form, edit the JSON in a
PR, or call the MCP server (`pnpm --filter aesthetic mcp`):
`submit_source`, `list_patterns`, `list_accounts`.
