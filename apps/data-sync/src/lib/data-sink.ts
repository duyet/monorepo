/**
 * Where syncers write: the data store of apps/api (a SQLite Durable Object).
 * A row that did not change is not rewritten on the server.
 */

export interface DataRow {
  key: string;
  data: Record<string, unknown>;
}

export interface WriteResult {
  written: number;
  pruned: number;
}

export interface DatasetStats {
  dataset: string;
  rows: number;
  lastChange: string;
}

export interface DataSink {
  write(
    dataset: string,
    rows: DataRow[],
    pruneBefore?: string
  ): Promise<WriteResult>;
  stats(): Promise<DatasetStats[]>;
}

const DEFAULT_API_URL = "https://api.duyet.net";
const TIMEOUT_MS = 30_000;

/** Returns `null` when `DATA_SYNC_TOKEN` is missing. */
export function createDataSink(
  env: Record<string, string | undefined> = process.env
): DataSink | null {
  const token = env.DATA_SYNC_TOKEN;
  if (!token) return null;
  const base = `${env.DATA_API_URL || DEFAULT_API_URL}/api/data`;

  async function request<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${base}/${path}`, {
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "data-sync-app",
      },
      method: body === undefined ? "GET" : "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(
        `Data API ${path} failed: ${response.status} ${(await response.text()).slice(0, 200)}`
      );
    }
    return (await response.json()) as T;
  }

  return {
    stats: () => request<DatasetStats[]>("stats"),
    write: (dataset, rows, pruneBefore) =>
      request<WriteResult>(dataset, { pruneBefore, rows }),
  };
}
