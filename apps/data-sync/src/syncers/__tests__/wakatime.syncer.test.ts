import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { WakaTimeSyncer } from "../wakatime.syncer";
import {
  createMockDataSink,
  expectSyncFailsWithoutWriting,
  type MockDataSink,
} from "./test-fixtures";

describe("WakaTimeSyncer", () => {
  let mockSink: MockDataSink;

  beforeEach(() => {
    mockSink = createMockDataSink();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("should create syncer instance", () => {
    const syncer = new WakaTimeSyncer(mockSink);
    expect(syncer).toBeDefined();
  });

  test("should be WakaTimeSyncer instance", () => {
    const syncer = new WakaTimeSyncer(mockSink);
    expect(syncer).toBeInstanceOf(WakaTimeSyncer);
  });

  test("should fail the sync without writing when WAKATIME_API_KEY is missing", async () => {
    await expectSyncFailsWithoutWriting({
      syncer: new WakaTimeSyncer(mockSink),
      sink: mockSink,
      missingEnvVars: ["WAKATIME_API_KEY"],
      errorMentions: "WAKATIME_API_KEY",
    });
  });
});
