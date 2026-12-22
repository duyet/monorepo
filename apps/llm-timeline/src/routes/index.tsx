import { Reveal } from "@duyet/components";
import { WordArt } from "@duyet/components/art/ArtCanvas";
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
    <div className="space-y-8">
      {/* Hero — mirrors the home (duyet.net) brand treatment */}
      <Reveal>
        <header className="pt-[clamp(6px,1.5vw,16px)]">
          <WordArt word="timeline" className="mb-5" />
          <h1 className={tw.pageTitle}>
            Every language model, from {firstYear}&ndash;{latestYear}.
          </h1>
          <p className={tw.lead}>
            An interactive timeline of {stats.models.toLocaleString()} language
            model releases from {stats.organizations.toLocaleString()}+
            organizations. Search, filter by license, and compare models side by
            side.
          </p>
          <p className="mt-3 font-[family-name:var(--font-mono)] text-xs text-[var(--rd-text-3)]">
            Updated {formatSyncTime(syncedAt)}
          </p>
        </header>
      </Reveal>

      <Reveal delay={100}>
        <StaticView
          models={models}
          stats={{
            models: stats.models,
            organizations: stats.organizations,
          }}
          sourceStats={stats.sources}
          view="models"
          license="all"
        />
      </Reveal>
    </div>
  );
}
