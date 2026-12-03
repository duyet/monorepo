import { cn } from "@duyet/libs/utils";
import { tw } from "../lib/tw";
import {
  ClearIcon,
  GridIcon,
  ListIcon,
  SearchIcon,
} from "../components/urls/icons";
import type { ViewMode } from "./filter-utils";

export function ProjectsSearchBar({
  searchQuery,
  setSearchQuery,
  view,
  setView,
  filteredCount,
  totalCount,
}: {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  view: ViewMode;
  setView: (view: ViewMode) => void;
  filteredCount: number;
  totalCount: number;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="relative min-w-0 max-w-[28rem] flex-1">
        <input
          type="search"
          aria-label="Search by name, tag, or domain"
          placeholder="Search projects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-10 w-full rounded-full bg-[var(--rd-surface-2)] pl-10 pr-10 text-sm text-[var(--rd-text)] outline-none placeholder:text-[var(--rd-text-3)] focus-visible:ring-2 focus-visible:ring-[var(--rd-ring)]"
        />
        <SearchIcon className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[var(--rd-text-3)]" />
        {searchQuery ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearchQuery("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent p-1 text-[var(--rd-text-3)]"
          >
            <ClearIcon className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      <div className="ml-auto flex items-center gap-3">
        {filteredCount !== totalCount ? (
          <span className={tw.rowMeta}>
            {`${filteredCount} of ${totalCount}`}
          </span>
        ) : null}
        <div className="flex rounded-full bg-[var(--rd-surface-2)] p-0.5">
          <button
            type="button"
            aria-label="List view"
            onClick={() => setView("list")}
            className={cn(
              "cursor-pointer rounded-full border-none p-[5px] transition-colors duration-150",
              view === "list"
                ? "bg-[var(--rd-bg)] text-[var(--rd-text)]"
                : "bg-transparent text-[var(--rd-text-3)]"
            )}
          >
            <ListIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Grid view"
            onClick={() => setView("grid")}
            className={cn(
              "cursor-pointer rounded-full border-none p-[5px] transition-colors duration-150",
              view === "grid"
                ? "bg-[var(--rd-bg)] text-[var(--rd-text)]"
                : "bg-transparent text-[var(--rd-text-3)]"
            )}
          >
            <GridIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
