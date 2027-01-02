# CLAUDE.md - Data Sync App Development Guide

This file provides guidance to Claude Code (claude.ai/code) when working with the data-sync application.

## Application Overview

The **data-sync** app is a CLI tool for syncing data from various external APIs to the data store of `apps/api`. It provides scheduled data collection for the monorepo's analytics infrastructure.

## Architecture & Tech Stack

### Core Technologies

- **Runtime**: Node.js
- **Storage**: SQLite Durable Object in `apps/api`, written with `POST /api/data/:dataset`
- **Language**: TypeScript
- **Pattern**: BaseSyncer abstract class for consistent syncer implementation

### Project Structure

```
apps/data-sync/
├── src/
│   ├── index.ts              # CLI entry point
│   ├── commands/
│   │   └── sync.ts           # Sync command handler
│   ├── syncers/
│   │   ├── index.ts          # Syncer registry
│   │   ├── wakatime.syncer.ts
│   │   ├── wakatime-activity.syncer.ts  # Daily granular activity
│   │   ├── cloudflare.syncer.ts
│   │   ├── github.syncer.ts
│   │   ├── posthog.syncer.ts
│   │   ├── unsplash.syncer.ts
│   │   ├── unsplash-photos.syncer.ts
│   │   └── ai-code-percentage.syncer.ts
│   ├── lib/
│   │   ├── base/
│   │   │   ├── syncer.ts     # BaseSyncer abstract class
│   │   │   └── types.ts      # Common types
│   │   ├── data-sink.ts      # HTTP client of the data store
│   │   └── logger.ts         # Structured logging
│   └── config/
│       └── sources.config.ts # Data source configurations
└── package.json
```

## Available Syncers

| Command (`pnpm run sync <name>`) | Dataset | Row key | Kept |
|---|---|---|---|
| `wakatime` | `wakatime` | date | 2 years |
| `wakatime-activity` | `wakatime-activity` | date | 3 years |
| `wakatime-goals` | `wakatime-goals` | goal | all |
| `wakatime-projects` | `wakatime-projects` | project | all |
| `wakatime-insights-best-day` | `wakatime-best-day` | range, date | all |
| `wakatime-insights-weekday` | `wakatime-weekday` | range, weekday | all |
| `cloudflare` | `cloudflare` | date | 2 years |
| `github` | `github` | date, user | 1 year |
| `posthog` | `posthog` | date, path | 2 years |
| `unsplash` | `unsplash` | date, photo | 90 days |
| `unsplash-photos` | `unsplash-photos` | photo | all |
| `ai-code-percentage` | `ai-percentage` | date, owner (daily totals) | 3 years |

## Storage and the free tier

The store runs on the Workers Free plan: 100,000 rows written and 5 million rows
read a day, 5 GB in total. A write that changes nothing writes no row. Keep it
that way: do not put a sync time or a raw API payload in a record, and store
totals per day rather than single events. `GET /api/data/stats` (bearer token)
lists the rows of each dataset.

## Development Commands

```bash
# Run a specific syncer
pnpm run sync <syncer-name>

# Run with date range
pnpm run sync wakatime-activity --start-date 2025-01-01 --end-date 2025-01-31

# Run all syncers
pnpm run sync all
```

## Creating a New Syncer

### 1. Extend BaseSyncer

```typescript
import { BaseSyncer } from "../lib/base";
import type { SyncOptions } from "../lib/base/types";

interface ApiResponse {
  // Your API response type
}

interface DbRecord {
  // Your record type
}

export class MySyncer extends BaseSyncer<ApiResponse, DbRecord> {
  constructor(sink: DataSink) {
    super(sink, "my-syncer");
  }

  protected getDataset(): string {
    return "my-dataset"; // add it to DATASETS in apps/api/src/routes/data.ts
  }

  protected getKey(record: DbRecord): string {
    return record.date;
  }

  protected async fetchFromApi(options: SyncOptions): Promise<ApiResponse[]> {
    // Fetch data from external API
  }

  protected async transform(data: ApiResponse[]): Promise<DbRecord[]> {
    // Transform API data to records
  }
}
```

### 2. Register the Syncer

In `src/syncers/index.ts`:

```typescript
import { MySyncer } from "./my.syncer";

export const syncerMap: Record<string, SyncerConstructor> = {
  // ... existing syncers
  "my-syncer": MySyncer,
};
```

## WakaTime Activity Syncer

The `wakatime-activity` syncer implements a hybrid storage strategy:

`apps/insights` reads days older than a week from
`GET /api/data/wakatime-activity?days=N` and recent days from the WakaTime API.

### Key Features

- **Incremental sync**: Only fetches data for the specified date range
- **AI breakdown**: Attempts to get human vs AI coding time from durations endpoint
- **Premium fallback**: Gracefully handles 402 errors (premium feature) by falling back to insights endpoint
- **Rate limiting**: 100ms delay between requests, 1s between chunks

### Usage

```bash
# Sync last 30 days (default)
pnpm run sync wakatime-activity

# Sync specific range
pnpm run sync wakatime-activity --start-date 2025-01-01 --end-date 2025-06-30

# Initial backfill (all history)
pnpm run sync wakatime-activity --start-date 2020-01-01
```

## Environment Variables

```bash
# Data store (not needed for --dry-run)
DATA_SYNC_TOKEN=xxxxxxxx
DATA_API_URL=https://api.duyet.net

# WakaTime
WAKATIME_API_KEY=waka_xxxxxxxx

# GitHub
GITHUB_TOKEN=ghp_xxxxxxxx

# Cloudflare
CLOUDFLARE_API_KEY=xxxxxxxx
CLOUDFLARE_ZONE_ID=xxxxxxxx
CLOUDFLARE_EMAIL=user@example.com

# PostHog
POSTHOG_API_KEY=phc_xxxxxxxx
POSTHOG_PROJECT_ID=5154

# Unsplash
UNSPLASH_ACCESS_KEY=xxxxxxxx
```

## BaseSyncer Features

The `BaseSyncer` abstract class provides:

- **Automatic retry**: Exponential backoff for transient failures
- **Rate limiting**: Configurable delays between API calls
- **Structured logging**: Consistent log format with context
- **Error handling**: Graceful failure with detailed error reporting
- **Batch processing**: Writes in chunks of 500 rows

## Best Practices

1. **Always use `withRetry`** for external API calls
2. **Implement proper rate limiting** to avoid API throttling
3. **Pick a stable row key**, so a re-run replaces rows
4. **Log meaningful context** for debugging sync issues
5. **Handle premium/paid API features gracefully** with fallbacks

## Testing

```bash
# Run all tests
pnpm run test

# Run specific syncer tests
pnpm run test wakatime
pnpm run test cloudflare
```

## Troubleshooting

### Common Issues

1. **API rate limits**: Increase delay between requests or reduce batch size
2. **Write rejected (401)**: `DATA_SYNC_TOKEN` differs between GitHub and the `duyet-api` worker
3. **Missing data**: Check date range parameters and API response format
4. **Duplicate data**: Check `getKey` returns the same key for the same record

### Debug Logging

Set `LOG_LEVEL=debug` for verbose output:

```bash
LOG_LEVEL=debug pnpm run sync wakatime-activity
```
