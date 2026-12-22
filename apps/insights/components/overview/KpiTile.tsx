import { Sparkline } from "@duyet/components";

interface KpiTileData {
  k: string;
  v: string;
  unit: string;
  sub: string;
  trend: string;
  spark: number[];
  /** true when a negative trend is desirable (e.g. spend going down) */
  good?: boolean;
}

function KpiTile({ t }: { t: KpiTileData }) {
  const up = t.trend.startsWith("+");
  const goodTrend = t.good ? !up : up;
  const hasSpark = t.spark.filter(Number.isFinite).length >= 2;
  return (
    <div className="rd-card p-[18px] flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <span className="rd-eyebrow text-[10.5px]">{t.k}</span>
        <span
          className={`font-mono text-[11.5px] ${goodTrend ? "text-[var(--rd-ok)]" : "text-[var(--rd-text-3)]"}`}
        >
          {t.trend}
        </span>
      </div>
      <div className="text-[1.75rem] font-medium tracking-[-0.04em] leading-none">
        {t.v}
        <span className="rd-unit">{t.unit}</span>
      </div>
      {hasSpark ? (
        <div className="h-[34px] -mx-1">
          <Sparkline
            data={t.spark}
            h={34}
            label={`${t.k} trend`}
            stroke={goodTrend ? "var(--rd-ok)" : "var(--rd-text-3)"}
          />
        </div>
      ) : (
        <div className="h-[34px]" />
      )}
      <div className="font-mono text-[var(--rd-text-3)] text-[11.5px]">
        {t.sub}
      </div>
    </div>
  );
}

export type { KpiTileData };
export { KpiTile };
