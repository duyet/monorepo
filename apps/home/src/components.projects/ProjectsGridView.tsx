import { Blocks } from "@duyet/components/editorial/Block";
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
        <section key={category} className="mt-10 first:mt-0">
          <CategoryHeader category={category} count={entries.length} />
          <Blocks>
            {entries.map((item) => (
              <ProjectCardRow key={item.name} item={item} />
            ))}
          </Blocks>
        </section>
      ))}
    </div>
  );
}
