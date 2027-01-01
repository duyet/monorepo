/**
 * Draw the share card of kb.duyet.net to `public/og.png`: its own painted scene,
 * from `@duyet/config/site-card`.
 *
 * Run with `pnpm run og:card` from `apps/kb`. The output is committed: it
 * never changes by itself, and the pages link it from the first deploy on.
 */

import { fileURLToPath } from "node:url";
import { writeSiteCard } from "@duyet/config/site-card";
import { SITE_TITLE } from "../lib/site";

const path = await writeSiteCard(
  {
    site: "kb.duyet.net",
    title: SITE_TITLE,
    line: "Apps, architecture, and references.",
  },
  fileURLToPath(new URL("../public/og.png", import.meta.url))
);

console.log(`og card -> ${path}`);
