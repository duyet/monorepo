import { Reveal } from "@duyet/components";
import { Split } from "@duyet/components/editorial/Split";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense } from "react";
import rawNotes from "../../../blog/public/notes-data.json";
import rawBlogPosts from "../../../blog/public/posts-data.json";
import { BlogTeaser } from "../components/BlogTeaser";
import { HomeHero } from "../components/HomeHero";
import { KeyboardFeatures } from "../components/KeyboardFeatures";
import { SelectedWorkShowcase } from "../components/SelectedWorkShowcase";
import { type AppItem, apps } from "../data/projects";
import { organizationJsonLd, personJsonLd, websiteJsonLd } from "../lib/jsonld";
import {
  SITE_OG_IMAGE,
  SITE_OG_IMAGE_ALT,
  SITE_TITLE,
  SITE_URL,
} from "../lib/og";
import { tw } from "../lib/tw";

/** The homepage sets its own description; its title is inherited from the root. */
const HOME_DESCRIPTION =
  "Duyet — Senior Data & AI Engineer. Agent workflows, data platforms, selected work, and writing.";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      {
        name: "description",
        content: HOME_DESCRIPTION,
      },
      ...ogMeta({
        url: `${SITE_URL}/`,
        title: SITE_TITLE,
        description: HOME_DESCRIPTION,
        image: SITE_OG_IMAGE,
        imageAlt: SITE_OG_IMAGE_ALT,
      }),
    ],
    links: [{ rel: "canonical", href: "https://duyet.net/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(websiteJsonLd()),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(personJsonLd()),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(organizationJsonLd()),
      },
    ],
  }),
});

interface RawPost {
  slug: string;
  title: string;
  date: string;
  thumbnail?: string;
  parent?: string;
}

const topLevelPosts = (rawBlogPosts as RawPost[]).filter((p) => !p.parent);
const recentPosts = topLevelPosts
  .slice(0, 6)
  .map(({ slug, title, date, thumbnail }) => ({
    slug,
    title,
    date,
    thumbnail,
  }));

const postsPerYear = topLevelPosts.reduce<Record<string, number>>(
  (years, { date }) => {
    const year = date.slice(0, 4);
    years[year] = (years[year] ?? 0) + 1;
    return years;
  },
  {}
);

const recentNotes = (
  rawNotes as { id: string; title: string; date: string }[]
).slice(0, 4);

const FEATURED: { name: string; tag: string; label: string }[] = [
  { name: "AnyRouter", tag: "AI Infra", label: "anyrouter.dev" },
  { name: "ClickHouse Monitoring", tag: "Data", label: "chmonitor.dev" },
  { name: "Templatebot", tag: "Marketplace", label: "templatebot" },
  { name: "AI;DR", tag: "News", label: "aidr.today" },
  { name: "OMA", tag: "AI", label: "OMA" },
  { name: "Summa", tag: "Data", label: "summa" },
  { name: "Agent State", tag: "AI", label: "agentstate.app" },
  {
    name: "Rust Tieng Viet",
    tag: "Rust",
    label: "rust-tieng-viet.github.io",
  },
  {
    name: "npx skills add duyet/build-agent",
    tag: "AI Skill",
    label: "duyet/build-agent",
  },
];

const MORE_NAMES = [
  "LLM over DNS",
  "ShareHTML",
  "Stamps",
  "Codex & Claude Plugins",
  "ccusage → ClickHouse",
  "Clauduck",
  "AI Agents",
  "MCP Tools",
];

const byName = new Map(apps.map((a) => [a.name, a]));
const featuredProjects = FEATURED.map(({ name, tag, label }) => {
  const item = byName.get(name);
  return item ? { item, tag, label } : null;
}).filter(
  (x): x is { item: AppItem; tag: string; label: string } => x !== null
);

const featuredNames = new Set(featuredProjects.map((p) => p.item.name));
const moreProjects = MORE_NAMES.map((name) => byName.get(name)).filter(
  (item): item is AppItem => !!item && !featuredNames.has(item.name)
);

function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <KeyboardFeatures />
      </Suspense>

      <HomeHero />

      <section className={tw.section}>
        <Reveal>
          <Split
            rail={
              <div className={tw.secHead}>
                <h2 className={tw.secTitle}>Selected work</h2>
                <Link to="/projects" className={tw.link}>
                  All projects <span aria-hidden="true">→</span>
                </Link>
              </div>
            }
          >
            <SelectedWorkShowcase
              featured={featuredProjects}
              more={moreProjects}
            />
          </Split>
        </Reveal>
      </section>

      <BlogTeaser
        posts={recentPosts}
        postsPerYear={postsPerYear}
        notes={recentNotes}
      />
    </>
  );
}
