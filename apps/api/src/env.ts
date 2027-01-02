export interface Env {
  AGENT_API_TOKEN?: string;
  API_TOKEN?: string;
  CLICKHOUSE_DATABASE?: string;
  CLICKHOUSE_HOST?: string;
  CLICKHOUSE_PASSWORD?: string;
  CLICKHOUSE_PORT?: string;
  CLICKHOUSE_PROTOCOL?: string;
  CLICKHOUSE_USER?: string;
  CLOUDFLARE_API_KEY?: string;
  CLOUDFLARE_API_TOKEN?: string;
  CLOUDFLARE_ZONE_ID?: string;
  DATA_STORE?: DurableObjectNamespace;
  DATA_SYNC_TOKEN?: string;
  NOTIFY_EMAIL?: SendEmail;
  OPENROUTER_API_KEY?: string;
  POSTHOG_API_KEY?: string;
  POSTHOG_PROJECT_ID?: string;
  SUBMISSIONS_DB?: D1Database;
  SUBMISSIONS_IP_SALT?: string;
  VITE_DUYET_BLOG_URL?: string;
  WAKATIME_API_KEY?: string;
}
