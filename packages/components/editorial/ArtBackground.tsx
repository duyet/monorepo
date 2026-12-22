import { Mist } from "../art/ArtCanvas";
import { type ArtName, DARK_ART, SITE_ARTS } from "../art/arts";

/**
 * Loose pixels in the page margins, in the colors of the footer art. They
 * drift on a noise field and leave the page column clear.
 */
export function ArtBackground({ art = "garden" }: { art?: ArtName }) {
  return (
    <>
      <Mist colors={SITE_ARTS[art].mist} className="dark:hidden" />
      <Mist colors={SITE_ARTS[DARK_ART].mist} className="hidden dark:block" />
    </>
  );
}
