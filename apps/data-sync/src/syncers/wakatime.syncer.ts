import {
  getWakaTimeRangeForElapsedDays,
  wakatimeConfig,
} from "@duyet/config/api";
import { BaseSyncer } from "../lib/base";
import type { SyncOptions } from "../lib/base/types";
import type { DataSink } from "../lib/data-sink";
import { daysBefore, daysBetween, isoDate } from "../lib/format";
import { fetchWakaTimeJson, wakaTimeApiUrl } from "../lib/wakatime";

interface WakaTimeCategory {
  name: string;
  total_seconds: number;
  percent: number;
}

interface WakaTimeLanguage {
  name: string;
  total_seconds: number;
  percent: number;
}

interface WakaTimeEditor {
  name: string;
  total_seconds: number;
  percent: number;
}

interface WakaTimeProject {
  name: string;
  total_seconds: number;
  percent: number;
}

interface WakaTimeOS {
  name: string;
  total_seconds: number;
  percent: number;
}

interface WakaTimeMachine {
  name: string;
  total_seconds: number;
  percent: number;
}

interface WakaTimeStatsResponse {
  data: {
    id: string;
    user_id: string;
    total_seconds: number;
    daily_average: number;
    // Range is a string identifier like "last_7_days", not an object
    range: string;
    // Start and end are top-level in data, not nested under range
    start: string;
    end: string;
    timeout: number;
    writes_only: boolean;
    timezone: string;
    holidays: number;
    status: string;
    categories: WakaTimeCategory[];
    languages: WakaTimeLanguage[];
    editors: WakaTimeEditor[];
    projects: WakaTimeProject[];
    operating_systems: WakaTimeOS[];
    machines: WakaTimeMachine[];
    days_including_holidays?: number;
    days_minus_holidays?: number;
    best_day?: {
      date: string;
      total_seconds: number;
    };
  };
}

interface WakaTimeDailyRecord {
  date: string;
  total_seconds: number;
  daily_average: number;
  days_active: number;
  categories: string;
  languages: string;
  editors: string;
  projects: string;
  operating_systems: string;
  machines: string;
  best_day_date: string | null;
  best_day_seconds: number | null;
}

export class WakaTimeSyncer extends BaseSyncer<
  WakaTimeStatsResponse,
  WakaTimeDailyRecord
> {
  constructor(sink: DataSink) {
    super(sink, "wakatime");
  }

  protected override readonly retentionDays = 730;

  protected getDataset(): string {
    return "wakatime";
  }

  protected getKey(record: WakaTimeDailyRecord): string {
    return record.date;
  }

  protected async fetchFromApi(
    options: SyncOptions
  ): Promise<WakaTimeStatsResponse[]> {
    const apiKey = process.env.WAKATIME_API_KEY;
    if (!apiKey) {
      throw new Error("WAKATIME_API_KEY environment variable not set");
    }

    const range = this.determineRange(options);
    this.logger.info(`Fetching WakaTime stats for range: ${range}`);

    const url = wakaTimeApiUrl(wakatimeConfig.endpoints.stats(range), apiKey);

    try {
      const response = await this.withRetry(() =>
        fetchWakaTimeJson<WakaTimeStatsResponse>(url)
      );

      if (!response || typeof response !== "object" || !response.data) {
        throw new Error("WakaTime API returned invalid response format");
      }

      return [response];
    } catch (error) {
      this.logger.error("Failed to fetch from WakaTime API", {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  protected async transform(
    data: WakaTimeStatsResponse[]
  ): Promise<WakaTimeDailyRecord[]> {
    return data.map((response) => {
      const { data: statsData } = response;

      // Use end date as the record date (end is top-level in data, not nested under range)
      const date = isoDate(statsData.end);

      return {
        date,
        // Whole seconds, so an unchanged range is not rewritten
        total_seconds: Math.round(statsData.total_seconds || 0),
        daily_average: Math.round(statsData.daily_average || 0),
        days_active:
          statsData.days_minus_holidays ||
          statsData.days_including_holidays ||
          0,
        categories: JSON.stringify(statsData.categories || []),
        languages: JSON.stringify(statsData.languages || []),
        editors: JSON.stringify(statsData.editors || []),
        projects: JSON.stringify(statsData.projects || []),
        operating_systems: JSON.stringify(statsData.operating_systems || []),
        machines: JSON.stringify(statsData.machines || []),
        best_day_date: statsData.best_day?.date || null,
        best_day_seconds: statsData.best_day?.total_seconds
          ? Math.round(statsData.best_day.total_seconds)
          : null,
      };
    });
  }

  private determineRange(options: SyncOptions): string {
    // Elapsed-day mapping, not the reader-facing selector mapping: the input is
    // an arbitrary backfill window, so the range has to round *up* to cover it.
    // A larger-than-needed range just re-reads rows the upsert already has.
    if (options.startDate || options.endDate) {
      const now = new Date();
      const start = options.startDate || daysBefore(now, 7);

      return getWakaTimeRangeForElapsedDays(daysBetween(start, now));
    }

    // Default to last 7 days for frequent syncing
    return getWakaTimeRangeForElapsedDays(7);
  }
}
