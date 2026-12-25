/**
 * Exit code for the photos prebuild.
 * An empty list is a failed publish only when a provider token was configured.
 * With no token, the script keeps the empty-file fallback and exits 0.
 */
export function photosDataExitCode(
  photos: readonly unknown[],
  tokenConfigured: boolean
): 0 | 1 {
  if (photos.length === 0 && tokenConfigured) return 1;
  return 0;
}

type DatedPhoto = { id: string; created_at: string };

/**
 * ClickHouse and the DuckDB cache lag Unsplash. A build that only writes
 * the fresh list drops photos already saved in photos-data.json.
 * Fresh copies win when an id is in both. The result is newest first.
 */
export function mergePhotoLists<T extends DatedPhoto>(
  fresh: readonly T[],
  kept: readonly T[]
): T[] {
  const byId = new Map<string, T>();
  for (const photo of kept) byId.set(photo.id, photo);
  for (const photo of fresh) byId.set(photo.id, photo);
  return [...byId.values()].sort((a, b) => {
    const aTime = new Date(a.created_at).getTime();
    const bTime = new Date(b.created_at).getTime();
    if (Number.isNaN(aTime) || Number.isNaN(bTime)) return 0;
    return bTime - aTime;
  });
}
