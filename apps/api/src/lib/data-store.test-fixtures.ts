import { DatabaseSync } from "node:sqlite";
import type { Env } from "../env.js";
import { DataStore, type SqlRunner } from "./data-store.js";

/** The Durable Object SQL surface over node's SQLite. */
export function createDataStoreEnv(): Env {
  const db = new DatabaseSync(":memory:");
  const sql: SqlRunner = {
    exec(query, ...bindings) {
      const statement = db.prepare(query);
      if (/^\s*SELECT/i.test(query)) {
        const rows = statement.all(...(bindings as string[]));
        return { rowsWritten: 0, toArray: () => rows };
      }
      const { changes } = statement.run(...(bindings as string[]));
      return { rowsWritten: Number(changes), toArray: () => [] };
    },
  };
  const store = new DataStore({
    storage: { sql, transactionSync: (closure) => closure() },
  });
  return {
    DATA_STORE: {
      get: () => ({
        fetch: (url: string, init: RequestInit) =>
          store.fetch(new Request(url, init)),
      }),
      idFromName: () => "data",
    } as unknown as Env["DATA_STORE"],
    DATA_SYNC_TOKEN: "sync-token",
  };
}
