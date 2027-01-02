/**
 * Data sync storage routes.
 * Writing and stats need `Authorization: Bearer <DATA_SYNC_TOKEN>`.
 * @module routes/data
 */

import {
  getBearerToken,
  timingSafeEqualStrings,
} from "@duyet/libs/workers-auth";
import { Hono, type MiddlewareHandler } from "hono";
import type { Env } from "../env.js";
import {
  callDataStore,
  type DataRow,
  type DatasetStats,
  type UpsertResult,
} from "../lib/data-store.js";

export const DATASETS = [
  "ai-percentage",
  "cloudflare",
  "github",
  "posthog",
  "unsplash",
  "unsplash-photos",
  "wakatime",
  "wakatime-activity",
  "wakatime-best-day",
  "wakatime-goals",
  "wakatime-projects",
  "wakatime-weekday",
];

export const MAX_ROWS_PER_REQUEST = 500;
const MAX_ACTIVITY_DAYS = 1100;

const dataRouter = new Hono<{ Bindings: Env }>();

const requireSyncToken: MiddlewareHandler<{ Bindings: Env }> = async (
  c,
  next
) => {
  const expected = c.env.DATA_SYNC_TOKEN;
  const token = getBearerToken(c.req.raw);
  if (!expected || !token || !timingSafeEqualStrings(token, expected)) {
    return c.json({ error: "unauthorized" }, 401);
  }
  await next();
};

function isDataRow(value: unknown): value is DataRow {
  const row = value as DataRow | null;
  return (
    typeof row?.key === "string" &&
    row.key.length > 0 &&
    typeof row.data === "object" &&
    row.data !== null
  );
}

dataRouter.get("/stats", requireSyncToken, async (c) => {
  return c.json(await callDataStore<DatasetStats[]>(c.env, { op: "stats" }));
});

/** Daily coding time, shown on insights.duyet.net. */
dataRouter.get("/wakatime-activity", async (c) => {
  const parsed = Number.parseInt(c.req.query("days") ?? "365", 10);
  const days =
    Number.isFinite(parsed) && parsed > 0
      ? Math.min(parsed, MAX_ACTIVITY_DAYS)
      : 365;
  const from = new Date(Date.now() - days * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const data = await callDataStore<Record<string, unknown>[]>(c.env, {
    dataset: "wakatime-activity",
    from,
    op: "read",
  });
  c.header("Access-Control-Allow-Origin", "*");
  c.header("Cache-Control", "public, max-age=3600");
  return c.json({ data });
});

dataRouter.post("/:dataset", requireSyncToken, async (c) => {
  const dataset = c.req.param("dataset");
  if (!DATASETS.includes(dataset)) {
    return c.json({ error: "unknown dataset" }, 404);
  }

  const body = (await c.req.json().catch(() => null)) as {
    rows?: unknown;
    pruneBefore?: unknown;
  } | null;
  const rows = body?.rows;
  const pruneBefore = body?.pruneBefore;
  if (
    !Array.isArray(rows) ||
    rows.length > MAX_ROWS_PER_REQUEST ||
    !rows.every(isDataRow) ||
    (pruneBefore !== undefined &&
      (typeof pruneBefore !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(pruneBefore)))
  ) {
    return c.json({ error: "invalid body" }, 400);
  }

  return c.json(
    await callDataStore<UpsertResult>(c.env, {
      dataset,
      op: "upsert",
      pruneBefore,
      rows,
    })
  );
});

export default dataRouter;
