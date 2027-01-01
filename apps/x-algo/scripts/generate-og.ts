/**
 * Draw the share card of x-algo.duyet.net to `public/og.png`: its own painted scene,
 * from `@duyet/config/site-card`.
 *
 * Run with `pnpm run og:card` from `apps/x-algo`. The output is committed: it
 * never changes by itself, and the pages link it from the first deploy on.
 */

import { fileURLToPath } from "node:url";
import { writeSiteCard } from "@duyet/config/site-card";
import { SITE_TITLE } from "../src/lib/scoring";

const path = await writeSiteCard(
  {
    site: "x-algo.duyet.net",
    title: SITE_TITLE,
    line: "Copy-link is 40× a like.",
  },
  fileURLToPath(new URL("../public/og.png", import.meta.url))
);

console.log(`og card -> ${path}`);
