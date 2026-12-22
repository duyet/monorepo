import { tw } from "@duyet/components/editorial/tw";
import type { Photo } from "@/lib/types";
import PhotoGrid from "./PhotoGrid";

interface PhotoGalleryProps {
  photos: Photo[];
}

/**
 * Gallery shell that introduces the collection and renders the photo grid.
 * The page intentionally stays simple so the images can carry the experience.
 */
export default function PhotoGallery({ photos }: PhotoGalleryProps) {
  const totalPhotos = photos.length;
  // `fallback-provider` marks the built-in samples explicitly. Matching on an
  // id prefix cannot work: the samples reuse real Unsplash ids, several of
  // which also appear in a healthy dataset.
  const isFallback =
    photos.length > 0 && photos.every((p) => p.isFallback === true);

  return (
    <>
      {/* Skip to content link for accessibility */}
      <a
        href="#main-content"
        className="bg-terracotta hover:bg-terracotta-medium sr-only z-50 rounded-lg px-4 py-2 text-white transition-all focus:not-sr-only focus:absolute focus:left-4 focus:top-20"
      >
        Skip to main content
      </a>

      <div>
        <div className="px-3 pt-10 pb-6 sm:px-4 sm:pt-12">
          <section
            className="max-w-3xl"
            aria-labelledby="intro-heading"
          >
            <p className={tw.eyebrow}>
              Photos
            </p>
            <h1
              id="intro-heading"
              className={tw.pageTitle}
            >
              Photography Collection
            </h1>
            <p className={`${tw.lead} !mb-6`}>
              {isFallback ? (
                <>
                  A selection of{" "}
                  <span className="font-semibold">
                    {totalPhotos} sample photos
                  </span>{" "}
                  to showcase the gallery. Configure your photo providers to
                  display your own collection.
                </>
              ) : (
                <>
                  A curated selection of {totalPhotos} photos from{" "}
                  <a
                    href="https://unsplash.com/@_duyet"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
                  >
                    Unsplash
                  </a>{" "}
                  and Cloudinary. Explore landscapes, architecture, and moments
                  captured through the lens.
                </>
              )}{" "}
              Prefer a narrative experience?{" "}
              <a
                href="/feed"
                className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
              >
                View the photo stream
              </a>
              .
            </p>
          </section>
        </div>
      </div>

      {/* Photo grid - full width with padding */}
      <section
        className="w-full py-4"
        aria-labelledby="photos-heading"
        id="main-content"
      >
        <h2 id="photos-heading" className="sr-only">
          Photo Gallery
        </h2>
        <PhotoGrid photos={photos} />
      </section>
    </>
  );
}
