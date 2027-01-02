export interface SourceConfig {
  name: string;
  enabled: boolean;
  schedule: string; // cron expression
  description: string;
}

export const sourceConfigs: Record<string, SourceConfig> = {
  wakatime: {
    name: "wakatime",
    enabled: true,
    schedule: "0 0 * * *", // Daily
    description: "WakaTime coding activity stats",
  },
  "wakatime-activity": {
    name: "wakatime-activity",
    enabled: true,
    schedule: "0 0 * * *", // Daily
    description: "WakaTime daily activity, read by insights.duyet.net",
  },
  cloudflare: {
    name: "cloudflare",
    enabled: true,
    schedule: "0 1 * * *", // Daily at 1am
    description: "Cloudflare analytics data",
  },
  github: {
    name: "github",
    enabled: true,
    schedule: "0 */6 * * *", // Every 6 hours
    description: "GitHub contributions and events",
  },
  unsplash: {
    name: "unsplash",
    enabled: true,
    schedule: "0 2 * * 0", // Weekly on Sunday
    description: "Unsplash photo statistics",
  },
  posthog: {
    name: "posthog",
    enabled: true,
    schedule: "0 3 * * *", // Daily at 3am
    description: "PostHog analytics and user behavior",
  },
  "unsplash-photos": {
    name: "unsplash-photos",
    enabled: true,
    schedule: "0 3 * * 0", // Weekly on Sunday at 3am
    description: "Unsplash full photo metadata with EXIF and location",
  },
  "ai-code-percentage": {
    name: "ai-code-percentage",
    enabled: true,
    schedule: "0 4 * * *", // Daily at 4am
    description: "AI vs human code percentage analysis",
  },
};

export const ALL_SOURCES = Object.keys(sourceConfigs);
