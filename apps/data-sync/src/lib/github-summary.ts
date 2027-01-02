import fs from "node:fs";
import type { DatasetStats } from "./data-sink";

interface SyncSummary {
  source: string;
  success: boolean;
  recordsProcessed: number;
  duration: number;
  error?: string;
}

/**
 * Write GitHub Actions job summary
 */
export async function writeJobSummary(
  summaries: SyncSummary[],
  datasets: DatasetStats[]
): Promise<void> {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;

  if (!summaryPath) {
    // Not running in GitHub Actions, skip
    return;
  }

  const successCount = summaries.filter((s) => s.success).length;
  const failureCount = summaries.length - successCount;
  const totalRecordsAdded = summaries.reduce(
    (sum, s) => sum + (s.success ? s.recordsProcessed : 0),
    0
  );

  let markdown = "";

  // Header
  markdown += "# 📊 Data Sync Summary\n\n";

  // Overall status
  const emoji = failureCount === 0 ? "✅" : "⚠️";
  markdown += `## ${emoji} Overall Status\n\n`;
  markdown += `- **Total Records Added:** ${totalRecordsAdded}\n`;
  markdown += `- **Successful Syncs:** ${successCount}\n`;
  markdown += `- **Failed Syncs:** ${failureCount}\n\n`;

  // Sync results table
  markdown += "## Sync Results\n\n";
  markdown += "| Source | Status | Records Added | Duration |\n";
  markdown += "|--------|--------|---------------|----------|\n";

  for (const summary of summaries) {
    const status = summary.success ? "✅" : "❌";
    const records = summary.recordsProcessed.toLocaleString();
    const duration = `${(summary.duration / 1000).toFixed(2)}s`;
    markdown += `| ${summary.source} | ${status} | ${records} | ${duration} |\n`;

    if (summary.error) {
      markdown += `| _Error_ | |||\n`;
      markdown += `| _${summary.error}_ | |||\n`;
    }
  }
  markdown += "\n";

  // Stored rows
  markdown += "## Stored Data\n\n";
  markdown += "| Dataset | Rows | Last Change |\n";
  markdown += "|---------|------|-------------|\n";

  for (const { dataset, rows, lastChange } of datasets) {
    markdown += `| ${dataset} | ${rows.toLocaleString()} | ${lastChange} |\n`;
  }
  markdown += "\n";

  // Write to summary file
  try {
    fs.appendFileSync(summaryPath, markdown);
  } catch (error) {
    console.error("Failed to write job summary:", error);
  }
}
