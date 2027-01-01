/**
 * Draw the share card of agent-assistant.duyet.net to `public/og.png`: its own painted scene,
 * from `@duyet/config/site-card`.
 *
 * Run with `pnpm run og:card` from `apps/agent-assistant`. The output is committed: it
 * never changes by itself, and the pages link it from the first deploy on.
 */

import { fileURLToPath } from "node:url";
import { writeSiteCard } from "@duyet/config/site-card";
import { SITE_TITLE } from "../src/lib/site";

const path = await writeSiteCard(
  {
    site: "agent-assistant.duyet.net",
    title: SITE_TITLE,
    line: "Personal AI assistant for Duyet.",
  },
  fileURLToPath(new URL("../public/og.png", import.meta.url))
);

console.log(`og card -> ${path}`);
