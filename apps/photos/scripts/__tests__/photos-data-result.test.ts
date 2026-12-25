import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  addMissingPhotos,
  mergePhotoLists,
  photosDataExitCode,
} from "../photos-data-result";

const emptyGallery = JSON.parse(
  readFileSync(
    join(import.meta.dirname!, "..", "__fixtures__", "empty-gallery.json"),
    "utf-8"
  )
) as unknown[];

describe("photosDataExitCode", () => {
  test("fails an empty gallery when a token was configured", () => {
    expect(photosDataExitCode(emptyGallery, true)).toBe(1);
  });

  test("keeps the empty-gallery fallback when no token is configured", () => {
    expect(photosDataExitCode(emptyGallery, false)).toBe(0);
  });

  test("accepts a non-empty list when a token is configured", () => {
    expect(photosDataExitCode([{ id: "fixture-photo" }], true)).toBe(0);
  });
});

describe("addMissingPhotos", () => {
  test("adds a photo the saved list does not have and keeps the saved copy", () => {
    const merged = addMissingPhotos(
      [{ id: "saved", created_at: "2025-11-30", label: "git" }],
      [
        { id: "saved", created_at: "2025-11-30", label: "api" },
        { id: "new", created_at: "2026-12-25T08:56:25Z" },
      ]
    );
    expect(merged).toEqual([
      { id: "new", created_at: "2026-12-25T08:56:25Z" },
      { id: "saved", created_at: "2025-11-30", label: "git" },
    ]);
  });
});

describe("mergePhotoLists", () => {
  test("keeps a photo the fresh list does not have yet", () => {
    const merged = mergePhotoLists(
      [{ id: "old", created_at: "2025-11-30 17:07:21" }],
      [{ id: "new", created_at: "2026-12-25T08:56:25Z" }]
    );
    expect(merged.map((photo) => photo.id)).toEqual(["new", "old"]);
  });

  test("lets the fresh copy replace the saved one", () => {
    const merged = mergePhotoLists(
      [{ id: "same", created_at: "2026-01-02", label: "fresh" }],
      [{ id: "same", created_at: "2026-01-01", label: "saved" }]
    );
    expect(merged).toEqual([
      { id: "same", created_at: "2026-01-02", label: "fresh" },
    ]);
  });
});
