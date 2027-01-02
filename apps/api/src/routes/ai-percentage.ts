/**
 * AI Percentage API Route
 * Provides AI code usage percentage data from the data store
 * @module routes/ai-percentage
 */

import { Hono } from "hono";
import type { Env } from "../env.js";
import { callDataStore } from "../lib/data-store.js";
import { edgeCache } from "../lib/edge-cache.js";

const AI_PERCENTAGE_CACHE_CONTROL =
  "public, max-age=3600, stale-while-revalidate=86400";

const aiPercentageCache = edgeCache({
  ttl: 3600,
  swr: 86400,
  // ?days=abc, ?days=9999 and ?days=3650 all query the same clamped window.
  canonicalize: (url) => {
    if (url.searchParams.has("days")) {
      url.searchParams.set(
        "days",
        String(parseHistoryDays(url.searchParams.get("days") ?? undefined))
      );
    }
  },
});

const aiPercentageRouter = new Hono<{ Bindings: Env }>();
const MAX_HISTORY_DAYS = 3650;

// Public daily totals, read by ai-percentage.duyet.net from the browser.
aiPercentageRouter.use("*", async (c, next) => {
  await next();
  c.res.headers.set("Access-Control-Allow-Origin", "*");
});

export function clampHistoryDays(rawDays: number): number {
  if (!Number.isFinite(rawDays) || rawDays <= 0) {
    return 365;
  }
  return Math.min(Math.floor(rawDays), MAX_HISTORY_DAYS);
}

/** Integer-parse the history `days` query param, then clamp. */
export function parseHistoryDays(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? "365", 10);
  return clampHistoryDays(parsed);
}

interface DayTotals {
  date: string;
  total_commits: number;
  human_commits: number;
  ai_commits: number;
  total_lines_added: number;
  human_lines_added: number;
  ai_lines_added: number;
}

const COUNTERS = [
  "total_commits",
  "human_commits",
  "ai_commits",
  "total_lines_added",
  "human_lines_added",
  "ai_lines_added",
] as const;

/** One total per day: the store keeps a row per (day, owner). */
async function readDailyTotals(env: Env, from = ""): Promise<DayTotals[]> {
  const rows = await callDataStore<Record<string, unknown>[]>(env, {
    dataset: "ai-percentage",
    from,
    op: "read",
  });
  const days = new Map<string, DayTotals>();
  for (const row of rows) {
    const date = String(row.date);
    const day = days.get(date) ?? {
      ai_commits: 0,
      ai_lines_added: 0,
      date,
      human_commits: 0,
      human_lines_added: 0,
      total_commits: 0,
      total_lines_added: 0,
    };
    for (const counter of COUNTERS) day[counter] += Number(row[counter]) || 0;
    days.set(date, day);
  }
  return [...days.values()];
}

export function aiPercentage(day: {
  ai_lines_added: number;
  total_lines_added: number;
}): number {
  if (day.total_lines_added <= 0) return 0;
  return (
    Math.round((day.ai_lines_added / day.total_lines_added) * 10_000) / 100
  );
}

/**
 * GET /api/ai/percentage/current
 *
 * Returns the most recent AI code percentage
 *
 * Example response:
 * {
 *   "ai_percentage": 26.5,
 *   "total_lines_added": 125000,
 *   "human_lines_added": 92000,
 *   "ai_lines_added": 33000
 * }
 */
aiPercentageRouter.get("/current", aiPercentageCache, async (c) => {
  try {
    const latest = (await readDailyTotals(c.env)).at(-1);
    if (!latest) {
      return c.json({ error: "No data available" }, 404);
    }

    c.header("Cache-Control", AI_PERCENTAGE_CACHE_CONTROL);

    return c.json({
      ai_percentage: aiPercentage(latest),
      total_lines_added: latest.total_lines_added,
      human_lines_added: latest.human_lines_added,
      ai_lines_added: latest.ai_lines_added,
    });
  } catch (error) {
    console.error("Error fetching current AI percentage:", error);
    return c.json({ error: "Failed to fetch data" }, 500);
  }
});

/**
 * GET /api/ai/percentage/history?days=365
 *
 * Returns historical AI code percentage data
 *
 * Query params:
 * - days: Number of days to look back (default: 365)
 *
 * Example response:
 * {
 *   "data": [
 *     {
 *       "date": "2025-01-01",
 *       "ai_percentage": 25.5,
 *       "total_lines_added": 5000,
 *       "human_lines_added": 3725,
 *       "ai_lines_added": 1275,
 *       "total_commits": 45,
 *       "human_commits": 35,
 *       "ai_commits": 10
 *     },
 *     ...
 *   ]
 * }
 */
aiPercentageRouter.get("/history", aiPercentageCache, async (c) => {
  const days = parseHistoryDays(c.req.query("days"));
  const from = new Date(Date.now() - days * 86_400_000)
    .toISOString()
    .slice(0, 10);

  try {
    const totals = await readDailyTotals(c.env, from);

    c.header("Cache-Control", AI_PERCENTAGE_CACHE_CONTROL);

    return c.json({
      data: totals.map((day) => ({ ...day, ai_percentage: aiPercentage(day) })),
    });
  } catch (error) {
    console.error("Error fetching AI percentage history:", error);
    return c.json({ error: "Failed to fetch data" }, 500);
  }
});

/**
 * GET /api/ai/percentage/available
 *
 * Checks if AI percentage data is available
 *
 * Example response:
 * {
 *   "available": true
 * }
 */
aiPercentageRouter.get("/available", aiPercentageCache, async (c) => {
  try {
    const totals = await readDailyTotals(c.env);
    c.header("Cache-Control", AI_PERCENTAGE_CACHE_CONTROL);
    return c.json({ available: totals.length > 0 });
  } catch (error) {
    console.error("Error checking AI percentage availability:", error);
    // Failure, not a genuine "no data": must not be cached past the outage.
    c.header("Cache-Control", "no-store");
    return c.json({ available: false });
  }
});

export default aiPercentageRouter;
