import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { CloudflareSyncer } from "../cloudflare.syncer";
import {
  createMockDataSink,
  expectSyncFailsWithoutWriting,
  type MockDataSink,
} from "./test-fixtures";

describe("CloudflareSyncer", () => {
  let mockSink: MockDataSink;

  beforeEach(() => {
    mockSink = createMockDataSink();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("should create syncer instance", () => {
    const syncer = new CloudflareSyncer(mockSink);
    expect(syncer).toBeDefined();
  });

  test("should be CloudflareSyncer instance", () => {
    const syncer = new CloudflareSyncer(mockSink);
    expect(syncer).toBeInstanceOf(CloudflareSyncer);
  });

  test("should fail the sync without writing when CLOUDFLARE credentials are missing", async () => {
    await expectSyncFailsWithoutWriting({
      syncer: new CloudflareSyncer(mockSink),
      sink: mockSink,
      missingEnvVars: [
        "CLOUDFLARE_ZONE_ID",
        "CLOUDFLARE_API_KEY",
        "CLOUDFLARE_API_TOKEN",
      ],
      errorMentions: "CLOUDFLARE",
    });
  });
});
