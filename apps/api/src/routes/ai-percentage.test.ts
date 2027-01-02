import { afterEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../env.js";
import app from "../index.js";
import { createDataStoreEnv } from "../lib/data-store.test-fixtures.js";
import {
  aiPercentage,
  clampHistoryDays,
  parseHistoryDays,
} from "./ai-percentage.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function stubCache() {
  const store = new Map<string, Response>();
  vi.stubGlobal("caches", {
    default: {
      match: async (r: Request) => store.get(r.url)?.clone(),
      put: async (u: string, r: Response) => void store.set(u, r),
    },
  });
  return store;
}

async function seed(env: Env, date: string, owner: string, ai: number) {
  await app.request(
    "/api/data/ai-percentage",
    {
      body: JSON.stringify({
        rows: [
          {
            data: {
              ai_commits: 1,
              ai_lines_added: ai,
              date,
              human_commits: 1,
              human_lines_added: 100 - ai,
              total_commits: 2,
              total_lines_added: 100,
            },
            key: `${date}|${owner}`,
          },
        ],
      }),
      headers: { Authorization: "Bearer sync-token" },
      method: "POST",
    },
    env
  );
}

describe("history days", () => {
  it("defaults invalid values to 365 and caps large requests", () => {
    expect(clampHistoryDays(Number.NaN)).toBe(365);
    expect(clampHistoryDays(0)).toBe(365);
    expect(parseHistoryDays("abc")).toBe(365);
    expect(parseHistoryDays("99999")).toBe(3650);
  });
});

describe("aiPercentage", () => {
  it("is zero for a day with no added lines", () => {
    expect(aiPercentage({ ai_lines_added: 0, total_lines_added: 0 })).toBe(0);
  });
});

describe("GET /api/ai/percentage/current", () => {
  it("adds up the owners of the latest day", async () => {
    const env = createDataStoreEnv();
    await seed(env, "2027-01-01", "duyet", 90);
    await seed(env, "2027-01-02", "duyet", 10);
    await seed(env, "2027-01-02", "duyetbot", 30);

    const res = await app.request("/api/ai/percentage/current", {}, env);

    expect(res.headers.get("Cache-Control")).toBe(
      "public, max-age=3600, stale-while-revalidate=86400"
    );
    expect(await res.json()).toEqual({
      ai_lines_added: 40,
      ai_percentage: 20,
      human_lines_added: 160,
      total_lines_added: 200,
    });
  });
});

describe("AI percentage edge caching", () => {
  it("shares one cached answer across equivalent history URLs", async () => {
    stubCache();
    const env = createDataStoreEnv();

    await app.request(
      "/api/ai/percentage/history?days=9999&utm_source=x",
      {},
      env
    );
    const again = await app.request(
      "/api/ai/percentage/history?days=3650",
      {},
      env
    );

    expect(again.headers.get("X-Edge-Cache")).toBe("HIT");
  });

  it("does not store the available:false produced by a failure", async () => {
    const store = stubCache();

    const res = await app.request("/api/ai/percentage/available", {}, {});

    expect(await res.json()).toEqual({ available: false });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(store.size).toBe(0);
  });
});
