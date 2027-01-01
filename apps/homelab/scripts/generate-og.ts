/**
 * Draw the share card of homelab.duyet.net to `public/og.png`: its own painted scene,
 * from `@duyet/config/site-card`.
 *
 * Run with `pnpm run og:card` from `apps/homelab`. The output is committed: it
 * never changes by itself, and the pages link it from the first deploy on.
 */

import { fileURLToPath } from "node:url";
import { writeSiteCard } from "@duyet/config/site-card";

const path = await writeSiteCard(
  {
    site: "homelab.duyet.net",
    title: "Homelab Dashboard",
    line: "Real-time metrics from five machines at home.",
  },
  fileURLToPath(new URL("../public/og.png", import.meta.url))
);

console.log(`og card -> ${path}`);
