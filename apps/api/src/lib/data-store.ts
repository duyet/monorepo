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
       SET data = excluded.data, updated_at = excluded.updated_at
       WHERE data IS NOT excluded.data`,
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

/** Rows of a dataset in key order, optionally from a key (or date) onwards. */
export function readRows(
  sql: SqlRunner,
  dataset: string,
  from = ""
): Record<string, unknown>[] {
  return sql
    .exec(
      "SELECT data FROM records WHERE dataset = ? AND key >= ? ORDER BY key",
      dataset,
      from
    )
    .toArray()
    .map((row) => JSON.parse(String(row.data)) as Record<string, unknown>);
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

  constructor(state: DurableState) {
    this.state = state;
    state.storage.sql.exec(SCHEMA);
  }

  async fetch(request: Request): Promise<Response> {
    const body = (await request.json()) as StoreRequest;
    const { sql } = this.state.storage;

    if (body.op === "upsert") {
      return Response.json(
        this.state.storage.transactionSync(() =>
          upsertRows(sql, body.dataset, body.rows, body.pruneBefore)
        )
      );
    }
    if (body.op === "read") {
      return Response.json(readRows(sql, body.dataset, body.from));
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
