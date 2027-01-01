/**
 * Draw the share card of photos.duyet.net to `public/og.png`: its own painted scene,
 * from `@duyet/config/site-card`.
 *
 * Run with `pnpm run og:card` from `apps/photos`. The output is committed: it
 * never changes by itself, and the pages link it from the first deploy on.
 */

import { fileURLToPath } from "node:url";
import { writeSiteCard } from "@duyet/config/site-card";

const path = await writeSiteCard(
  {
    site: "photos.duyet.net",
    title: "Photos",
    line: "Landscapes, portraits, and street photography.",
  },
  fileURLToPath(new URL("../public/og.png", import.meta.url))
);

console.log(`og card -> ${path}`);
