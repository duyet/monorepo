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
        <section key={category} className="mt-12 first:mt-6">
          <CategoryHeader category={category} count={entries.length} />
          <div className="grid gap-x-5 gap-y-8 pt-2 sm:grid-cols-2">
            {entries.map((item) => (
              <ProjectCardRow key={item.name} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
