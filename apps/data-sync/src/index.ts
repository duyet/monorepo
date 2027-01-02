#!/usr/bin/env tsx

function printHelp() {
  console.log(`
Data Sync CLI

Usage:
  pnpm run start -- <command> [options]

Commands:
  sync [sources...]    Sync data from external sources

Sync Command:
  pnpm run sync -- all                    Sync all enabled sources
  pnpm run sync -- wakatime               Sync specific source
  pnpm run sync -- wakatime cloudflare    Sync multiple sources
  pnpm run sync -- all --dry-run          Preview without writing

Available Sources:
  - wakatime      WakaTime coding activity stats
  - cloudflare    Cloudflare analytics data
  - github        GitHub contributions and events
  - unsplash      Unsplash photo statistics

Examples:
  pnpm run sync -- all

For more information, visit: https://github.com/duyet/monorepo
`);
}

async function main() {
  const command = process.argv[2];

  if (
    !command ||
    command === "help" ||
    command === "--help" ||
    command === "-h"
  ) {
    printHelp();
    process.exit(0);
  }

  switch (command) {
    case "sync":
      await import("./commands/sync");
      break;

    default:
      console.error(`Unknown command: ${command}\n`);
      printHelp();
      process.exit(1);
  }
}

main().catch((error) => {
  console.error("Command failed:", error);
  process.exit(1);
});
