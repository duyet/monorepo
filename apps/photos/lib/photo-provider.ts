import { getAllCloudinaryPhotos } from "./cloudinary-provider";
import type { PhotoFetchError } from "./errors";
import { UnknownPhotoError } from "./errors";
import { getFallbackPhotos } from "./fallback-provider";
import { getAllR2Photos } from "./r2-provider";
import type { Photo } from "./types";
import { listUnsplashPhotos } from "./unsplash-provider";

// Re-export Photo type for convenience
export type { Photo } from "./types";

/**
 * Hosted files sit beside Unsplash.
 * A non-empty R2 manifest replaces Cloudinary, so a migrated photo is not listed twice.
 */
async function loadHostedPhotos(): Promise<Photo[]> {
  const r2Photos = await getAllR2Photos();
  if (r2Photos.length > 0) {
    console.log(`✅ R2 CDN: ${r2Photos.length} photos`);
    return r2Photos;
  }
  if (!process.env.CLOUDINARY_CLOUD_NAME) return [];
  try {
    const cloudinaryPhotos = await getAllCloudinaryPhotos();
    if (cloudinaryPhotos.length > 0) {
      console.log(`✅ Cloudinary: ${cloudinaryPhotos.length} photos`);
    }
    return cloudinaryPhotos;
  } catch (error) {
    console.error("❌ Error fetching Cloudinary photos:", error);
    return [];
  }
}

/**
 * Get all photos from all enabled providers.
 * Priority: Unsplash API > hosted files > Fallback
 *
 * ClickHouse and the DuckDB copy of it are deprecated. Both were behind
 * Unsplash, and a build that trusted them dropped the newer photos.
 *
 * - Unsplash API: the live list, when UNSPLASH_ACCESS_KEY is set
 * - R2: resized files on the CDN. Used instead of Cloudinary once the manifest has photos
 * - Cloudinary: only when the R2 manifest is still empty
 * - Fallback: Sample photos when Unsplash and hosted files both fail
 *
 * Always returns photos, never throws.
 */
export async function getAllPhotos(): Promise<Photo[]> {
  console.log("📸 Fetching photos from Unsplash...");
  console.log("");

  const allPhotos: Photo[] = [];
  const errors: PhotoFetchError[] = [];

  const [unsplashResult, hostedResult] = await Promise.allSettled([
    listUnsplashPhotos(),
    loadHostedPhotos(),
  ]);

  // Handle Unsplash result
  if (unsplashResult.status === "fulfilled") {
    const result = unsplashResult.value;
    if (result.success) {
      allPhotos.push(...result.photos);
      console.log(`✅ Unsplash: ${result.photos.length} photos`);
    } else {
      console.error(
        `❌ Unsplash error: ${result.error.userMessage} (${result.error.type})`
      );
      errors.push(result.error);
    }
  } else {
    console.error(
      "❌ Unexpected error fetching Unsplash photos:",
      unsplashResult.reason
    );
    errors.push(new UnknownPhotoError(unsplashResult.reason));
  }

  if (hostedResult.status === "fulfilled") {
    allPhotos.push(...hostedResult.value);
  } else {
    console.error("❌ Error fetching hosted photos:", hostedResult.reason);
    errors.push(new UnknownPhotoError(hostedResult.reason));
  }

  // If both providers failed and we have no photos, use fallback
  if (allPhotos.length === 0 && errors.length > 0) {
    console.log("");
    console.log("🚫 All photo providers failed to return photos.");
    console.log("   📦 Using fallback photos...");

    const fallbackPhotos = await getFallbackPhotos();
    allPhotos.push(...fallbackPhotos);
  }

  // Sort all photos by creation date (newest first) and deduplicate by ID
  const uniquePhotos = Array.from(
    new Map(allPhotos.map((p) => [p.id, p])).values()
  );

  uniquePhotos.sort((a, b) => {
    const dateA = new Date(a.created_at).getTime();
    const dateB = new Date(b.created_at).getTime();
    if (Number.isNaN(dateA) || Number.isNaN(dateB)) return 0;
    return dateB - dateA;
  });

  console.log("");
  console.log(`📊 Total unique photos: ${uniquePhotos.length}`);
  console.log("");

  return uniquePhotos;
}
