import { CategoryHeader } from "../components/urls/CategoryHeader";
import type { AppItem } from "../data/projects";
import { ProjectCardRow } from "./ProjectCardRow";

export function ProjectsGridView({
  grouped,
}: {
  grouped: Map<string, AppItem[]>;
}) {
  return (
    <div>
      {Array.from(grouped.entries()).map(([category, entries]) => (
        <section key={category} className="mt-5 first:mt-0">
          <CategoryHeader category={category} count={entries.length} />
          <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((item) => (
              <ProjectCardRow key={item.name} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
