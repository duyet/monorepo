import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import Container from "@duyet/components/Container";
import { ogHeadLinks, ogMeta } from "@duyet/config/og";
import PhotoGallery from "@/components/PhotoGallery";
import { LoadingGrid } from "@/components/LoadingStates";
import { usePhotos } from "@/hooks/usePhotos";

const SITE_URL = "https://photos.duyet.net";
const SITE_OG_IMAGE = `${SITE_URL}/og.png?v=2`;

export const Route = createFileRoute("/$year")({
  beforeLoad: ({ params }) => {
    const yearNum = Number.parseInt(params.year, 10);
    if (
      Number.isNaN(yearNum) ||
      yearNum < 2000 ||
      yearNum > new Date().getFullYear()
    ) {
      throw notFound();
    }
  },
  head: ({ params }) => {
    const year = params.year;
    const url = `${SITE_URL}/${year}`;
    return {
      meta: [
        { title: `Photos from ${year} | duyet.net` },
        {
          name: "description",
          content: `Photography collection from ${year} by Duyệt. Explore stunning landscapes, portraits, and street photography captured throughout ${year}.`,
        },
        // Overrides the root's og:url/og:title/og:description for this page; the
        // card itself is shared, so only the identity tags change.
        ...ogMeta({
          url,
          title: `Photos from ${year} | duyet.net`,
          description: `Photography from ${year} by Duyệt — landscapes, portraits, and street photography.`,
          image: SITE_OG_IMAGE,
          imageAlt: `Photography by Duyet from ${year}`,
        }),
      ],
      links: ogHeadLinks({ url }),
    };
  },
  component: YearPage,
});

function YearPage() {
  const { year } = Route.useParams();
  const { photos, error, isLoading } = usePhotos();

  if (isLoading) {
    return <LoadingGrid />;
  }

  if (error && photos.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            Failed to load photos. Please try again later.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-muted px-4 py-2 transition-colors hover:bg-border"
          >
            Back to all photos
          </Link>
        </div>
      </div>
    );
  }

  const yearPhotos = photos.filter((photo) => {
    const photoYear = new Date(photo.created_at).getFullYear().toString();
    return photoYear === year;
  });

  if (yearPhotos.length === 0) {
    return (
      <Container>
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <p className="mb-2 text-lg font-medium text-foreground">
              No photos from {year}
            </p>
            <p className="mb-6 text-muted-foreground">
              There are no photos in the gallery from this year.
            </p>
            <a
              href="/"
              className="inline-block rounded-lg bg-muted px-4 py-2 transition-colors hover:bg-border"
            >
              Back to all photos
            </a>
          </div>
        </div>
      </Container>
    );
  }

  return <PhotoGallery photos={yearPhotos} />;
}
