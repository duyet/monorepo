import { afterEach, describe, expect, it, vi } from "vitest";
import type { SyncOptions, SyncResult } from "../../lib/base/types";
import {
  createMockDataSink,
  expectSyncFailsWithoutWriting,
} from "./test-fixtures";

afterEach(() => {
  vi.unstubAllEnvs();
});

function syncResult(overrides: Partial<SyncResult> = {}): SyncResult {
  return {
    source: "test-source",
    success: false,
    recordsProcessed: 0,
    recordsInserted: 0,
    recordsUpdated: 0,
    errors: [
      {
        message: "WAKATIME_API_KEY environment variable not set",
        retryable: false,
      },
    ],
    startTime: new Date(0),
    endTime: new Date(0),
    durationMs: 0,
    ...overrides,
  };
}

describe("expectSyncFailsWithoutWriting", () => {
  it("clears the named env vars and syncs as a dry run", async () => {
    vi.stubEnv("WAKATIME_API_KEY", "leaked-key");
    vi.stubEnv("CLOUDFLARE_API_KEY", "leaked-key");
    const observed: { env: Array<string | undefined>; options?: SyncOptions } =
      { env: [] };

    await expectSyncFailsWithoutWriting({
      syncer: {
        sync: async (options) => {
          observed.options = options;
          observed.env.push(
            process.env.WAKATIME_API_KEY,
            process.env.CLOUDFLARE_API_KEY
          );
          return syncResult();
        },
      },
      sink: createMockDataSink(),
      missingEnvVars: ["WAKATIME_API_KEY", "CLOUDFLARE_API_KEY"],
      errorMentions: "WAKATIME_API_KEY",
    });

    expect(observed.env).toEqual([undefined, undefined]);
    expect(observed.options).toEqual({ dryRun: true });
  });

  it("passes when the syncer reports the failure and writes nothing", async () => {
    await expect(
      expectSyncFailsWithoutWriting({
        syncer: { sync: async () => syncResult() },
        sink: createMockDataSink(),
        missingEnvVars: ["WAKATIME_API_KEY"],
        errorMentions: "WAKATIME_API_KEY",
      })
    ).resolves.toBeUndefined();
  });

  it("fails when the reported error does not mention the missing setting", async () => {
    await expect(
      expectSyncFailsWithoutWriting({
        syncer: { sync: async () => syncResult() },
        sink: createMockDataSink(),
        missingEnvVars: ["WAKATIME_API_KEY"],
        errorMentions: "CLOUDFLARE",
      })
    ).rejects.toThrow();
  });

  // The whole point of the shared helper: a `success: false` result on its own
  // would still pass if the syncer had already written. Every other assertion
  // here is satisfied on purpose, so the only thing that can reject is the
  // no-write check.
  it("fails when the syncer reports failure but still wrote", async () => {
    const sink = createMockDataSink();

    await expect(
      expectSyncFailsWithoutWriting({
        syncer: {
          sync: async () => {
            await sink.write("wakatime", []);
            return syncResult();
          },
        },
        sink,
        missingEnvVars: ["WAKATIME_API_KEY"],
        errorMentions: "WAKATIME_API_KEY",
      })
    ).rejects.toThrow(/to not be called/);

    expect(sink.write).toHaveBeenCalledTimes(1);
  });
});
