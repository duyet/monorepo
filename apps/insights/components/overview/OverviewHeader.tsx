/**
 * The page header: eyebrow, the one-sentence title, the standfirst, and the
 * "last updated" stamp with its source list.
 *
 * Split out of the route because it is the only part of the page that depends
 * on the *absence* of data (`generatedAt === null` renders a plain "Last 30
 * days"), and that fallback was previously buried in the same ternary chain as
 * the date format.
 */

import { Eyebrow } from "@duyet/components";
import { WordArt } from "@duyet/components/art/ArtCanvas";
import { tw } from "@duyet/components/editorial/tw";

function OverviewHeader({ generatedAt }: { generatedAt: string | null }) {
  return (
    <>
      {/* ---- Header ---- */}
      <WordArt word="insights" className="mb-3" />
      <Eyebrow>Insights · Last 30 days</Eyebrow>
      <h1 className={`${tw.pageTitle} !mt-3 max-w-[32ch]`}>
        A quiet view of what shipped, what ran, and what was read.
      </h1>
      <p className={tw.lead}>
        One editorial page across coding time, AI usage, traffic, and the
        most-read posts. No dashboards, no chrome — just the numbers and what
        they meant this month.
      </p>
      <div className="font-mono text-[var(--rd-text-3)] text-xs mt-4">
        {generatedAt ? `Last updated ${generatedAt}` : `Last 30 days`} ·
        sources: Cloudflare, PostHog, ClickHouse, WakaTime
      </div>
    </>
  );
}

export { OverviewHeader };
