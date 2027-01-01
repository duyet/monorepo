/**
 * Draw the share card of insights.duyet.net to `public/og.png`: its own painted scene,
 * from `@duyet/config/site-card`.
 *
 * Run with `pnpm run og:card` from `apps/insights`. The output is committed: it
 * never changes by itself, and the pages link it from the first deploy on.
 */

import { fileURLToPath } from "node:url";
import { writeSiteCard } from "@duyet/config/site-card";
import { SITE_TITLE } from "../lib/site";

const path = await writeSiteCard(
  {
    site: "insights.duyet.net",
    title: SITE_TITLE,
    line: "Traffic, AI usage, coding activity, and content.",
  },
  fileURLToPath(new URL("../public/og.png", import.meta.url))
);

console.log(`og card -> ${path}`);
