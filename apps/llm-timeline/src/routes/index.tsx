import { tw } from "@duyet/components/editorial/tw";
import { createFileRoute } from "@tanstack/react-router";
import { StaticView } from "@/components/StaticView";
import { models, syncedAt, years } from "@/lib/data";
import { formatSyncTime } from "@/lib/sync-time";
import { getStats } from "@/lib/utils";

const stats = getStats(models);
const firstYear = years[years.length - 1];
const latestYear = years[0];

export const Route = createFileRoute("/")({
  component: LLMTimelinePage,
});

function LLMTimelinePage() {
  return (
    <div className="space-y-5">
      <header className="pt-[clamp(6px,1.5vw,16px)]">
        <h1 className={tw.pageTitle}>
          {firstYear}&ndash;{latestYear}
        </h1>
        <p className={tw.lead}>
          {stats.models.toLocaleString()} language models from{" "}
          {stats.organizations.toLocaleString()} organizations. Updated{" "}
          {formatSyncTime(syncedAt)}.
        </p>
      </header>

      <StaticView models={models} view="models" license="all" />
    </div>
  );
}
