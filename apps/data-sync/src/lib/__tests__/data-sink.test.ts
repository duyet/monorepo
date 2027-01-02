import { afterEach, describe, expect, test, vi } from "vitest";
import { BaseSyncer } from "../base/syncer";
import { createDataSink } from "../data-sink";

class DailySyncer extends BaseSyncer<number, { date: string }> {
  protected override readonly retentionDays = 30;

  protected async fetchFromApi() {
    return Array.from({ length: 501 }, (_, i) => i);
  }

  protected async transform(data: number[]) {
    return data.map((i) => ({ date: `row-${i}` }));
  }

  protected getDataset() {
    return "github";
  }

  protected getKey(record: { date: string }) {
    return record.date;
  }
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("data sink", () => {
  test("is unavailable without a token", () => {
    expect(createDataSink({})).toBeNull();
  });

  test("sends batches and prunes only with the last one", async () => {
    vi.useFakeTimers({ now: new Date("2026-03-31T12:00:00Z") });
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () => Response.json({ pruned: 0, written: 1 }));
    const sink = createDataSink({ DATA_SYNC_TOKEN: "t" });
    if (!sink) throw new Error("sink expected");

    const result = await new DailySyncer(sink, "daily").sync({});

    expect(result.success).toBe(true);
    const bodies = fetchSpy.mock.calls.map(([, init]) =>
      JSON.parse(String(init?.body))
    );
    expect(bodies.map((body) => body.rows.length)).toEqual([500, 1]);
    expect(bodies.map((body) => body.pruneBefore)).toEqual([
      undefined,
      "2026-03-01",
    ]);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe(
      "https://api.duyet.net/api/data/github"
    );
  });

  test("reports a rejected write as a failed sync", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(
      async () => new Response("unauthorized", { status: 401 })
    );
    const sink = createDataSink({ DATA_SYNC_TOKEN: "t" });
    if (!sink) throw new Error("sink expected");

    const result = await new DailySyncer(sink, "daily").sync({});

    expect(result.success).toBe(false);
    expect(result.recordsInserted).toBe(0);
    expect(result.errors[0]?.message).toContain("401");
  });
});
