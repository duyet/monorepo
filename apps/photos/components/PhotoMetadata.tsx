import { Info, X } from "lucide-react";
import { useState } from "react";
import {
  formatCameraName,
  formatExifSettings,
  formatPhotoDate,
} from "@/lib/MetadataFormatters";
import type { Photo } from "@/lib/photo-provider";

interface PhotoMetadataProps {
  photo: Photo;
  className?: string;
}

/**
 * PhotoMetadata: Expandable metadata display component
 * Shows detailed info about photo: stats, EXIF, location when expanded
 */
export default function PhotoMetadata({
  photo,
  className = "",
}: PhotoMetadataProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const cameraName = formatCameraName(photo);
  const exifSettings = formatExifSettings(photo);
  const hasLocation =
    photo.location && (photo.location.city || photo.location.country);
  const location = hasLocation
    ? [photo.location?.city, photo.location?.country].filter(Boolean).join(", ")
    : null;

  // Format file size
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };
  const fileSize = formatFileSize(photo.bytes);

  // Don't show button if there's no metadata to display
  const hasMetadata =
    photo.stats ||
    cameraName ||
    exifSettings ||
    hasLocation ||
    fileSize ||
    photo.format ||
    photo.tags?.length;

  if (!hasMetadata) return null;

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      {/* Info Toggle Icon */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="group inline-flex items-center justify-center rounded-full p-1 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
        aria-label={isExpanded ? "Hide photo details" : "Show photo details"}
        aria-expanded={isExpanded}
      >
        {isExpanded ? <X className="h-4 w-4" /> : <Info className="h-4 w-4" />}
      </button>

      {/* Expandable Metadata Panel */}
      {isExpanded && (
        <div className="absolute left-0 top-full z-10 mt-2 min-w-64 max-w-xs rounded border border-border bg-card px-3 py-2 text-left">
          <div className="space-y-1 text-[11px] text-foreground">
            {/* Provider */}
            <div className="font-medium">
              {photo.provider === "r2"
                ? "CDN"
                : photo.provider === "cloudinary"
                  ? "CDN: cloudinary"
                  : "Unsplash"}
            </div>

            {/* Date */}
            <div>{formatPhotoDate(photo.created_at)}</div>

            {/* File Info (Cloudinary) */}
            {(fileSize || photo.format) && (
              <div>
                {photo.format?.toUpperCase()}
                {fileSize && ` • ${fileSize}`}
              </div>
            )}

            {/* Stats */}
            {photo.stats &&
              (photo.stats.views !== undefined ||
                photo.stats.downloads !== undefined) && (
                <>
                  {photo.stats.views !== undefined && (
                    <div>{photo.stats.views.toLocaleString()} views</div>
                  )}
                  {photo.stats.downloads !== undefined && (
                    <div>
                      {photo.stats.downloads.toLocaleString()} downloads
                    </div>
                  )}
                </>
              )}

            {/* Camera & EXIF */}
            {cameraName && (
              <div>
                {cameraName}
                {exifSettings && ` • ${exifSettings}`}
              </div>
            )}

            {/* Location */}
            {location && <div>{location}</div>}

            {/* Tags (Cloudinary) */}
            {photo.tags && photo.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {photo.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="rounded bg-muted px-1.5 py-0.5 text-[10px]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
