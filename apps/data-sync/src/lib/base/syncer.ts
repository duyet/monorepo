import type { DataRow, DataSink } from "../data-sink";
import { daysBefore, isoDateOf } from "../format";
import { createLogger } from "../logger";
import type { SyncError, SyncOptions, SyncResult } from "./types";

const ROWS_PER_REQUEST = 500;

export abstract class BaseSyncer<TApiResponse, TRecord> {
  protected readonly sourceName: string;
  protected sink: DataSink;
  /** Rows older than this are deleted on write. Keys must start with the date. */
  protected readonly retentionDays?: number;
  protected readonly logger: ReturnType<typeof createLogger>;

  constructor(sink: DataSink, sourceName: string) {
    this.sink = sink;
    this.sourceName = sourceName;
    this.logger = createLogger(sourceName);
  }

  /**
   * Main sync entry point
   */
  async sync(options: SyncOptions = {}): Promise<SyncResult> {
    const startTime = new Date();
    const errors: SyncError[] = [];
    let recordsProcessed = 0;
    let recordsInserted = 0;
    const recordsUpdated = 0;

    try {
      this.logger.info("Starting sync", { options });

      // 1. Fetch from API with retry
      const apiData = await this.withRetry(
        () => this.fetchFromApi(options),
        options.retryCount ?? 3
      );

      // 2. Transform to records
      const records = await this.transform(apiData);
      recordsProcessed = records.length;

      this.logger.info(`Transformed ${recordsProcessed} records`);

      // 3. Insert with version metadata (if not dry run)
      if (!options.dryRun && records.length > 0) {
        recordsInserted = await this.insert(records);
        this.logger.info(`Inserted ${recordsInserted} records`);
      } else if (options.dryRun) {
        this.logger.info("Dry run mode - skipping insert");
      } else {
        this.logger.info("No records to insert");
      }

      const endTime = new Date();
      const durationMs = endTime.getTime() - startTime.getTime();

      this.logger.info("Sync completed successfully", {
        durationMs,
        recordsProcessed,
        recordsInserted,
      });

      return {
        source: this.sourceName,
        success: true,
        recordsProcessed,
        recordsInserted,
        recordsUpdated,
        errors,
        startTime,
        endTime,
        durationMs,
      };
    } catch (error) {
      const endTime = new Date();
      const durationMs = endTime.getTime() - startTime.getTime();

      const syncError: SyncError = {
        message: error instanceof Error ? error.message : String(error),
        code:
          error instanceof Error && "code" in error
            ? String(error.code)
            : undefined,
        retryable: error instanceof Error ? this.isRetryable(error) : false,
        context: { options },
      };

      errors.push(syncError);
      this.logger.error("Sync failed", syncError);

      return {
        source: this.sourceName,
        success: false,
        recordsProcessed,
        recordsInserted,
        recordsUpdated,
        errors,
        startTime,
        endTime,
        durationMs,
      };
    }
  }

  /**
   * Fetch data from external API - implemented by subclass
   */
  protected abstract fetchFromApi(
    options: SyncOptions
  ): Promise<TApiResponse[]>;

  /**
   * Transform API response to records - implemented by subclass
   */
  protected abstract transform(data: TApiResponse[]): Promise<TRecord[]>;

  /**
   * Get the target dataset name
   */
  protected abstract getDataset(): string;

  /**
   * Unique key of a record inside the dataset
   */
  protected abstract getKey(record: TRecord): string;

  /**
   * Upsert records, then drop what fell out of retention
   */
  protected async insert(records: TRecord[]): Promise<number> {
    const rows: DataRow[] = records.map((record) => ({
      data: record as Record<string, unknown>,
      key: this.getKey(record),
    }));
    const cutoff = this.retentionDays
      ? isoDateOf(daysBefore(new Date(), this.retentionDays))
      : undefined;
    let written = 0;
    let pruned = 0;

    for (let i = 0; i < rows.length; i += ROWS_PER_REQUEST) {
      const isLast = i + ROWS_PER_REQUEST >= rows.length;
      const result = await this.sink.write(
        this.getDataset(),
        rows.slice(i, i + ROWS_PER_REQUEST),
        isLast ? cutoff : undefined
      );
      written += result.written;
      pruned += result.pruned;
    }

    this.logger.info("Stored records", { pruned, written });
    return records.length;
  }

  /**
   * Retry with exponential backoff
   */
  protected async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries = 3
  ): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt === maxRetries || !this.isRetryable(lastError)) {
          throw lastError;
        }

        const delayMs = 2 ** (attempt - 1) * 1000; // 1s, 2s, 4s
        this.logger.warn(
          `Attempt ${attempt} failed, retrying in ${delayMs}ms`,
          {
            error: lastError.message,
          }
        );

        await this.sleep(delayMs);
      }
    }

    throw lastError;
  }

  /**
   * Check if an error is retryable
   */
  private isRetryable(error: Error): boolean {
    const retryablePatterns = [
      /timeout/i,
      /ECONNRESET/i,
      /ETIMEDOUT/i,
      /ENOTFOUND/i,
      /429/,
      /502/,
      /503/,
      /504/,
      /rate limit/i,
      /temporarily unavailable/i,
    ];
    return retryablePatterns.some((pattern) => pattern.test(error.message));
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
