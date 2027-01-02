/**
 * Storage for the data syncs: one SQLite table inside a Durable Object.
 *
 * `apps/data-sync` writes through POST /api/data/:dataset and the dashboards
 * read back. It stays inside the Workers Free plan: a row that did not change
 * is not rewritten, and `WITHOUT ROWID` with no extra index makes one changed
 * record cost one written row.
 *
 * Time series keys start with an ISO date, so a date range and retention are
 * both primary-key ranges.
 * @module lib/data-store
 */

import type { Env } from "../env.js";

export interface DataRow {
  key: string;
  data: Record<string, unknown>;
}

export interface UpsertResult {
  written: number;
  pruned: number;
}

export interface DatasetStats {
  dataset: string;
  rows: number;
  lastChange: string;
}

/** The part of the Durable Object SQL API used here. */
export interface SqlRunner {
  exec(
    query: string,
    ...bindings: unknown[]
  ): { toArray(): Record<string, unknown>[]; readonly rowsWritten: number };
}

const SCHEMA = `CREATE TABLE IF NOT EXISTS records (
  dataset TEXT NOT NULL,
  key TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (dataset, key)
) WITHOUT ROWID`;

/**
 * What a changed row becomes. A measured AI split is never replaced by a later
 * estimate, but that day's total still moves.
 */
const MERGED_DATA = `CASE
  WHEN coalesce(json_extract(data, '$.has_ai_breakdown'), 0) = 1
    AND coalesce(json_extract(excluded.data, '$.has_ai_breakdown'), 1) = 0
  THEN json_set(data, '$.total_seconds', json_extract(excluded.data, '$.total_seconds'))
  ELSE excluded.data
END`;

export function upsertRows(
  sql: SqlRunner,
  dataset: string,
  rows: DataRow[],
  pruneBefore?: string
): UpsertResult {
  const now = new Date().toISOString();
  let written = 0;
  for (const row of rows) {
    written += sql.exec(
      `INSERT INTO records (dataset, key, data, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (dataset, key) DO UPDATE
       SET data = ${MERGED_DATA}, updated_at = excluded.updated_at
       WHERE data IS NOT ${MERGED_DATA}`,
      dataset,
      row.key,
      JSON.stringify(row.data),
      now
    ).rowsWritten;
  }

  const pruned = pruneBefore
    ? sql.exec(
        "DELETE FROM records WHERE dataset = ? AND key < ?",
        dataset,
        pruneBefore
      ).rowsWritten
    : 0;

  return { pruned, written };
}

/** Every row of a dataset, in key order. */
export function readRows(sql: SqlRunner, dataset: string): DataRow[] {
  return sql
    .exec(
      "SELECT key, data FROM records WHERE dataset = ? ORDER BY key",
      dataset
    )
    .toArray()
    .map((row) => ({
      data: JSON.parse(String(row.data)) as Record<string, unknown>,
      key: String(row.key),
    }));
}

export function datasetStats(sql: SqlRunner): DatasetStats[] {
  return sql
    .exec(
      `SELECT dataset, COUNT(*) AS rows, MAX(updated_at) AS lastChange
       FROM records GROUP BY dataset ORDER BY dataset`
    )
    .toArray() as unknown as DatasetStats[];
}

interface DurableState {
  storage: {
    sql: SqlRunner;
    transactionSync<T>(closure: () => T): T;
  };
}

export type StoreRequest =
  | { op: "upsert"; dataset: string; rows: DataRow[]; pruneBefore?: string }
  | { op: "read"; dataset: string; from?: string }
  | { op: "stats" };

export class DataStore {
  private readonly state: DurableState;
  /**
   * Datasets read since the last write. The read routes are public, and this
   * keeps repeated requests from spending the daily free rows-read quota.
   */
  private readonly cache = new Map<string, DataRow[]>();

  constructor(state: DurableState) {
    this.state = state;
    state.storage.sql.exec(SCHEMA);
  }

  async fetch(request: Request): Promise<Response> {
    const body = (await request.json()) as StoreRequest;
    const { sql } = this.state.storage;

    if (body.op === "upsert") {
      this.cache.delete(body.dataset);
      return Response.json(
        this.state.storage.transactionSync(() =>
          upsertRows(sql, body.dataset, body.rows, body.pruneBefore)
        )
      );
    }
    if (body.op === "read") {
      const rows = this.cache.get(body.dataset) ?? readRows(sql, body.dataset);
      this.cache.set(body.dataset, rows);
      const from = body.from ?? "";
      return Response.json(
        rows.filter((row) => row.key >= from).map((row) => row.data)
      );
    }
    return Response.json(datasetStats(sql));
  }
}

/** Call the single store object. Throws when the binding is missing or it fails. */
export async function callDataStore<T>(
  env: Env,
  body: StoreRequest
): Promise<T> {
  if (!env.DATA_STORE) {
    throw new Error("DATA_STORE is not bound");
  }
  const stub = env.DATA_STORE.get(env.DATA_STORE.idFromName("data"));
  const response = await stub.fetch("https://data-store/", {
    body: JSON.stringify(body),
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(`Data store failed: ${response.status}`);
  }
  return (await response.json()) as T;
}
