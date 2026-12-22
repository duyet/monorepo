import { DonutChart } from "@/components/charts";

type Language = { name: string; percent: number; total_seconds: number };

export function WakaTimeLanguagesView({
  languages,
}: {
  languages: Language[];
}) {
  return (
    <div className="grid gap-6">
      {/* Language Distribution - Pie Chart */}
      <div className="rounded-xl p-4">
        <div className="mb-4">
          <h3 className="font-medium text-[var(--foreground)]">
            Language Breakdown
          </h3>
          <p className="text-xs text-muted-foreground">
            Full pie view of usage distribution
          </p>
        </div>
        <div className="flex justify-center">
          <DonutChart
            category="percent"
            data={languages.slice(0, 8)}
            index="name"
            showLabel
            variant="pie"
          />
        </div>
      </div>

      {/* Language Distribution - Donut Chart */}
      <div className="rounded-xl p-4">
        <div className="mb-4">
          <h3 className="font-medium text-[var(--foreground)]">
            Language Distribution
          </h3>
          <p className="text-xs text-muted-foreground">
            Visual breakdown by usage
          </p>
        </div>
        <div className="flex justify-center">
          <DonutChart
            category="percent"
            data={languages.slice(0, 8)}
            index="name"
            showLabel
            variant="donut"
          />
        </div>
      </div>
    </div>
  );
}
