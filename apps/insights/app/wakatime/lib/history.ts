/**
 * Stored WakaTime activity, written by apps/data-sync and served by
 * apps/api (`GET /api/data/wakatime-activity`).
 */

import type { WakaTimeDailyActivity } from "./types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://api.duyet.net";

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

/**
 * Stored days in [beforeDate - days, beforeDate), newest first. Empty when the
 * store cannot be read, so the page falls back to the WakaTime API data.
 */
export async function getStoredActivity(
  days: number,
  beforeDate: Date = new Date()
): Promise<WakaTimeDailyActivity[]> {
  const startDate = new Date(beforeDate);
  startDate.setDate(startDate.getDate() - days);
  const from = formatDate(startDate);
  const before = formatDate(beforeDate);
  // The endpoint counts back from today.
  const lookback = Math.ceil((Date.now() - startDate.getTime()) / 86_400_000);

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/data/wakatime-activity?days=${lookback}`
    );
    if (!response.ok) {
      console.warn("[WakaTime history] Request failed:", response.status);
      return [];
    }
    const { data } = (await response.json()) as {
      data: WakaTimeDailyActivity[];
    };

    return data
      .filter((row) => row.date >= from && row.date < before)
      .map((row) => ({
        date: row.date,
        total_seconds: Number(row.total_seconds) || 0,
        human_seconds: Number(row.human_seconds) || 0,
        ai_seconds: Number(row.ai_seconds) || 0,
        has_ai_breakdown: Boolean(row.has_ai_breakdown),
        source: row.source || "api",
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    console.warn("[WakaTime history] Request failed:", error);
    return [];
  }
}
