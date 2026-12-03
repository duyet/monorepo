import { CategoryHeader } from "../components/urls/CategoryHeader";
import type { AppItem } from "../data/projects";
import { ProjectListRow } from "./ProjectListRow";

export function ProjectsListView({
  items,
  grouped,
  searchQuery,
}: {
  items: AppItem[];
  grouped: Map<string, AppItem[]>;
  searchQuery: string;
}) {
  if (searchQuery) {
    return (
      <div>
        {items.map((item) => (
          <ProjectListRow key={item.name} item={item} />
        ))}
      </div>
    );
  }

  return (
    <div>
      {Array.from(grouped.entries()).map(([category, entries]) => (
        <section
          key={category}
          className="mt-5 grid gap-x-8 first:mt-0 lg:grid-cols-[7rem_minmax(0,1fr)]"
        >
          <CategoryHeader
            category={category}
            count={entries.length}
            className="lg:sticky lg:top-[calc(var(--rd-nav-h)+1rem)] lg:self-start lg:pt-3"
          />
          <div>
            {entries.map((item) => (
              <ProjectListRow key={item.name} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
