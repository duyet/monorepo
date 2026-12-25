import { StaticView } from "@/components/StaticView";
import { models } from "@/lib/data";
import { type FilterState, filterModels, slugify } from "@/lib/utils";

type View = "models" | "organizations";

interface TimelinePageProps {
  view?: View;
  license?: "all" | "open" | "closed" | "partial";
  year?: number;
  orgSlug?: string;
}

export function TimelinePage({
  view = "models",
  license = "all",
  year,
  orgSlug,
}: TimelinePageProps) {
  // Build filter state from props
  const baseFilters: FilterState = {
    search: "",
    license: license,
    type: "all",
    org: "",
    source: "all",
    domain: "all",
    params: "all",
  };

  // Apply year filter if specified
  let filtered = filterModels(models, baseFilters);
  if (year) {
    filtered = filtered.filter(
      (model) => new Date(model.date).getFullYear() === year
    );
  }

  // Apply org filter if orgSlug is specified
  let orgName: string | undefined;
  if (orgSlug) {
    // Find the org name by matching slug
    const orgs = Array.from(new Set(models.map((m) => m.org)));
    const matchedOrg = orgs.find((org) => slugify(org) === orgSlug);
    if (matchedOrg) {
      orgName = matchedOrg;
      filtered = filtered.filter((model) => model.org === matchedOrg);
    }
  }

  return (
    <StaticView
      models={filtered}
      view={view}
      license={license}
      year={year}
      org={orgName}
    />
  );
}
