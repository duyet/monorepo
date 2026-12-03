import { PageHero } from "@duyet/components/editorial/PageHero";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute } from "@tanstack/react-router";
import { ProjectsCatalog } from "../components.projects/ProjectsCatalog";
import { apps } from "../data/projects";
import { tw } from "../lib/tw";
import { BUILT_AT, formatBuiltTime } from "../lib/utils";
import { SITE_OG_IMAGE, SITE_OG_IMAGE_ALT, SITE_URL } from "../lib/og";

const PROJECTS_TITLE = "Projects | Duyet Le";
const PROJECTS_DESCRIPTION =
  "A complete list of Duyet Le projects, apps, dashboards, AI tools, and open source work.";

export const Route = createFileRoute("/projects")({
  component: ProjectsPage,
  head: () => ({
    meta: [
      { title: PROJECTS_TITLE },
      { name: "description", content: PROJECTS_DESCRIPTION },
      ...ogMeta({
        url: `${SITE_URL}/projects`,
        title: PROJECTS_TITLE,
        description: PROJECTS_DESCRIPTION,
        image: SITE_OG_IMAGE,
        imageAlt: SITE_OG_IMAGE_ALT,
      }),
    ],
    links: [{ rel: "canonical", href: "https://duyet.net/projects" }],
  }),
});

function ProjectsPage() {
  return (
    <div className="min-h-screen bg-[var(--rd-bg)] text-[var(--rd-text)]">
      <PageHero
        title={
          <>
            Projects
            <span className="ml-3 align-top font-[family-name:var(--font-mono)] text-sm text-[var(--rd-text-3)]">
              {apps.length}
            </span>
          </>
        }
        lead="Products, tools, and open source — most of it live on a subdomain or a GitHub repo."
        meta={`Built ${formatBuiltTime(BUILT_AT)}`}
      />
      <main
        className={`${tw.wrap} pt-[clamp(1.5rem,3vw,2rem)] pb-[clamp(2.5rem,5vw,4rem)]`}
      >
        <ProjectsCatalog />
      </main>
    </div>
  );
}
