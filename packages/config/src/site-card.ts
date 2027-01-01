/**
 * The share card of one site: its title, and its own painted scene from
 * `@duyet/art-engine` (`site` in `PAINTED` lists the scenes). The same input
 * gives the same file, so an app commits its `public/og.png`.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { PRESETS } from "@duyet/art-engine";
import { renderCard } from "@duyet/art-engine/node";

export type SiteCard = {
  /** The domain, as in `PAINTED`: picks the scene and its ground. */
  site: string;
  /** Another scene of `PAINTED` on the ground of `site`. */
  scene?: string;
  title: string;
  /** One short line under the title. */
  line?: string;
};

export async function writeSiteCard(
  { site, scene, title, line }: SiteCard,
  outPath: string
): Promise<string> {
  const { logo } = PRESETS.duyet;
  const png = renderCard({
    preset: { site: "duyet", name: site, logo },
    siteArt: site,
    subject: scene,
    title,
    line,
    maxColors: 256,
  });
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, png);
  return outPath;
}
