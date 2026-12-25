import { cn } from "@duyet/libs/utils";
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CompactTimeline } from "@/components/CompactTimeline";
import {
  KeyboardHelpButton,
  KeyboardHelpTooltip,
  useKeyboardShortcuts,
} from "@/components/KeyboardShortcuts";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";
import type { Model } from "@/lib/data";
import { organizations } from "@/lib/data";
import {
  DEFAULT_FILTERS,
  type FilterState,
  filterModels,
  groupByOrg,
  slugify,
} from "@/lib/utils";

type View = "models" | "organizations";
type License = "all" | "open" | "closed" | "partial";

const LICENSES: { id: License; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "closed", label: "Closed" },
  { id: "partial", label: "Partial" },
];

interface StaticViewProps {
  models: Model[];
  view: View;
  license?: License;
  year?: number;
  org?: string;
}

export function StaticView({
  models: allModels,
  view,
  license = "all",
  year,
  org,
}: StaticViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [licenseFilter, setLicenseFilter] = useState<License>(license);
  const [orgFilter, setOrgFilter] = useState(org ?? "");

  useEffect(() => {
    const updateFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setSearchQuery(params.get("search") || "");
      if (!org) setOrgFilter(params.get("org") || "");
    };
    updateFromUrl();
    window.addEventListener("popstate", updateFromUrl);
    return () => window.removeEventListener("popstate", updateFromUrl);
  }, [org]);

  const filteredModels = useMemo(() => {
    const filters: FilterState = {
      ...DEFAULT_FILTERS,
      search: searchQuery,
      license: licenseFilter,
      org: orgFilter,
    };
    return filterModels(allModels, filters);
  }, [allModels, searchQuery, licenseFilter, orgFilter]);

  const modelsByOrg = useMemo(
    () => groupByOrg(filteredModels),
    [filteredModels]
  );

  const { showHelp, setShowHelp, shortcutOrgs } = useKeyboardShortcuts({
    organizations,
    onFilterByOrg: setOrgFilter,
    onClearFilters: () => {
      setOrgFilter(org ?? "");
      setSearchQuery("");
      setLicenseFilter(license);
    },
  });

  const countLabel =
    view === "organizations"
      ? `${modelsByOrg.size.toLocaleString()} organizations`
      : `${filteredModels.length.toLocaleString()} models`;

  return (
    <>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <SearchAutocomplete
            value={searchQuery}
            onChange={setSearchQuery}
            inputClassName="h-8"
            placeholder={
              view === "organizations"
                ? "Search organizations"
                : "Search models"
            }
          />
        </div>
        {view === "models" && (
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="License"
          >
            {LICENSES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={licenseFilter === item.id}
                onClick={() => setLicenseFilter(item.id)}
                className={cn(
                  "h-8 px-2 text-[0.8125rem]",
                  licenseFilter === item.id
                    ? "font-medium text-[var(--rd-text)]"
                    : "text-[var(--rd-text-3)] hover:text-[var(--rd-text)]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mb-2 flex items-center gap-3 font-[family-name:var(--font-mono)] text-[0.75rem] text-[var(--rd-text-3)]">
        <span className="tabular-nums">{countLabel}</span>
        {view === "models" && (
          <span className="flex items-center gap-2">
            <Dot label="Open" className="bg-[var(--rd-ok)]" />
            <Dot label="Closed" className="bg-[var(--rd-down)]" />
            <Dot label="Partial" className="bg-[var(--rd-accent)]" />
          </span>
        )}
        {orgFilter && !org && (
          <button
            type="button"
            onClick={() => setOrgFilter("")}
            className="text-[var(--rd-text-2)] hover:text-[var(--rd-text)]"
          >
            {orgFilter} ×
          </button>
        )}
        {year ? <span>{year}</span> : null}
      </div>

      {view === "models" && <CompactTimeline models={filteredModels} />}

      {view === "organizations" && (
        <ul className="m-0 list-none p-0">
          {Array.from(modelsByOrg.entries()).map(([orgName, orgModels]) => (
            <li key={orgName} className="border-b border-[var(--rd-line)]">
              <Link
                to="/org/$slug"
                params={{ slug: slugify(orgName) }}
                className="flex h-8 items-center justify-between gap-3 text-inherit no-underline"
              >
                <span className="truncate text-[0.9375rem] text-[var(--rd-text)]">
                  {orgName}
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[0.75rem] tabular-nums text-[var(--rd-text-3)]">
                  {orgModels.length}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <KeyboardHelpTooltip
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
        shortcutOrgs={shortcutOrgs}
      />
      <KeyboardHelpButton onClick={() => setShowHelp(true)} />
    </>
  );
}

function Dot({ label, className }: { label: string; className: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span
        aria-hidden
        className={cn("h-[5px] w-[5px] rounded-full", className)}
      />
      {label}
    </span>
  );
}
