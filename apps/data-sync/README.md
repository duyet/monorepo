# data-sync

Syncs external sources (WakaTime, Cloudflare, GitHub, PostHog, Unsplash) into
the data store of `apps/api`. GitHub Actions runs it on a schedule
(`.github/workflows/data-sync-*.yml`).

```bash
pnpm run sync <source> --dry-run   # fetch and transform, write nothing
pnpm run sync <source>             # needs DATA_SYNC_TOKEN
```

See [CLAUDE.md](./CLAUDE.md) for the datasets, the environment variables and how
to add a syncer.
