import { describe, expect, it } from "vitest";
import type { Env } from "../env.js";
import app from "../index.js";
import { createDataStoreEnv as createEnv } from "./data-store.test-fixtures.js";

function post(env: Env, dataset: string, body: unknown, token = "sync-token") {
  return app.request(
    `/api/data/${dataset}`,
    {
      body: JSON.stringify(body),
      headers: { Authorization: `Bearer ${token}` },
      method: "POST",
    },
    env
  );
}

const day = (date: string, total_seconds: number) => ({
  data: { date, total_seconds },
  key: date,
});

describe("data sync storage", () => {
  it("rejects a wrong token, an unknown dataset and a bad body", async () => {
    const env = createEnv();
    expect((await post(env, "github", { rows: [] }, "nope")).status).toBe(401);
    expect((await post(env, "secrets", { rows: [] })).status).toBe(404);
    expect((await post(env, "github", { rows: [{ key: "" }] })).status).toBe(
      400
    );
    expect((await app.request("/api/data/stats", {}, env)).status).toBe(401);
  });

  it("writes only rows that are new or changed", async () => {
    const env = createEnv();
    const first = await post(env, "wakatime-activity", {
      rows: [day("2027-01-01", 10), day("2027-01-02", 20)],
    });
    expect(await first.json()).toEqual({ pruned: 0, written: 2 });

    const again = await post(env, "wakatime-activity", {
      rows: [day("2027-01-01", 10), day("2027-01-02", 25)],
    });
    expect(await again.json()).toEqual({ pruned: 0, written: 1 });
  });

  it("prunes rows older than the cutoff", async () => {
    const env = createEnv();
    const response = await post(env, "wakatime-activity", {
      pruneBefore: "2026-01-01",
      rows: [day("2025-12-31", 1), day("2027-01-01", 2)],
    });
    expect(await response.json()).toEqual({ pruned: 1, written: 2 });
  });

  it("serves wakatime activity from the requested window", async () => {
    const env = createEnv();
    const today = new Date().toISOString().slice(0, 10);
    await post(env, "wakatime-activity", {
      rows: [day("2000-01-01", 1), day(today, 2)],
    });

    const response = await app.request(
      "/api/data/wakatime-activity?days=30",
      {},
      env
    );
    expect(await response.json()).toEqual({
      data: [{ date: today, total_seconds: 2 }],
    });
  });

  it("serves the AI percentage computed from daily counts", async () => {
    const env = createEnv();
    const counts = {
      ai_commits: 1,
      ai_lines_added: 25,
      date: new Date().toISOString().slice(0, 10),
      human_commits: 1,
      human_lines_added: 75,
      total_commits: 2,
      total_lines_added: 100,
    };
    await post(env, "ai-percentage", {
      rows: [{ data: counts, key: `${counts.date}|duyet` }],
    });

    const history = await app.request("/api/ai/percentage/history", {}, env);
    expect(await history.json()).toEqual({
      data: [{ ...counts, ai_percentage: 25 }],
    });
  });

  it("keeps a measured AI split, and reads see later writes", async () => {
    const env = createEnv();
    const today = new Date().toISOString().slice(0, 10);
    const row = (total_seconds: number, has_ai_breakdown: number) => ({
      rows: [
        { data: { date: today, has_ai_breakdown, total_seconds }, key: today },
      ],
    });
    const read = async () =>
      (
        await app.request("/api/data/wakatime-activity?days=30", {}, env)
      ).json();

    await post(env, "wakatime-activity", row(1, 0));
    await read();
    await post(env, "wakatime-activity", row(2, 1));
    const estimate = await post(env, "wakatime-activity", row(2, 0));
    expect(await estimate.json()).toEqual({ pruned: 0, written: 0 });

    const larger = await post(env, "wakatime-activity", row(3, 0));
    expect(await larger.json()).toEqual({ pruned: 0, written: 1 });
    expect(await read()).toEqual({
      data: [{ date: today, has_ai_breakdown: 1, total_seconds: 3 }],
    });
  });
});
