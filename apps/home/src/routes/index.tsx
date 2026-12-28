import { Reveal } from "@duyet/components";
import { Split } from "@duyet/components/editorial/Split";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense } from "react";
import rawNotes from "../../../blog/public/notes-data.json";
import rawBlogPosts from "../../../blog/public/posts-data.json";
import { BlogTeaser } from "../components/BlogTeaser";
import { HomeHero } from "../components/HomeHero";
import { INTRO_DESCRIPTION } from "../components/IntroStory";
import { KeyboardFeatures } from "../components/KeyboardFeatures";
import { SelectedWorkShowcase } from "../components/SelectedWorkShowcase";
import { apps } from "../data/projects";
import { organizationJsonLd, personJsonLd, websiteJsonLd } from "../lib/jsonld";
import {
  SITE_OG_IMAGE,
  SITE_OG_IMAGE_ALT,
  SITE_TITLE,
  SITE_URL,
} from "../lib/og";
import { tw } from "../lib/tw";

/** The homepage sets its own description; its title is inherited from the root. */
const HOME_DESCRIPTION = INTRO_DESCRIPTION;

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
  parent?: string;
}

const recentPosts = (rawBlogPosts as RawPost[])
  .filter((p) => !p.parent)
  .slice(0, 6)
  .map(({ slug, title, date }) => ({ slug, title, date }));

const recentNotes = (
  rawNotes as { id: string; title: string; date: string }[]
).slice(0, 5);

const FEATURED: {
  name: string;
  tag: string;
  label: string;
  line: string;
  post?: { href: string; title: string };
}[] = [
  {
    name: "AnyRouter",
    tag: "AI Infra",
    label: "anyrouter.dev",
    line: "One API for every AI model",
    post: {
      href: "https://blog.duyet.net/2026/12/anyrouter-2026/",
      title: "AnyRouter 2026",
    },
  },
  {
    name: "ClickHouse Monitoring",
    tag: "Data",
    label: "chmonitor.dev",
    line: "ClickHouse monitoring with AI agent support",
    post: {
      href: "https://blog.duyet.net/2024/03/clickhouse-monitoring/",
      title: "Monitoring ClickHouse on Kubernetes",
    },
  },
  {
    name: "Templatebot",
    tag: "Marketplace",
    label: "templatebot",
    line: "Marketplace for Grok Bot templates",
    post: {
      href: "https://blog.duyet.net/2026/08/grok-bot/",
      title: "Grok Bot",
    },
  },
  {
    name: "AI;DR",
    tag: "News",
    label: "aidr.today",
    line: "The day's AI stories in a short digest",
  },
  {
    name: "OMA",
    tag: "AI",
    label: "OMA",
    line: "Self-hosted control plane for managed agents",
    post: {
      href: "https://blog.duyet.net/2026/07/open-managed-agents/",
      title: "Open Managed Agents",
    },
  },
  {
    name: "Summa",
    tag: "Data",
    label: "summa",
    line: "Token and usage analytics for AI agents",
  },
  {
    name: "Aesthetic",
    tag: "Design",
    label: "aesthetic",
    line: "Archive of patterns, textures and code art",
  },
  {
    name: "Agent State",
    tag: "AI",
    label: "agentstate.app",
    line: "Persistent memory for AI agents",
  },
  {
    name: "Rust Tieng Viet",
    tag: "Rust",
    label: "rust-tieng-viet",
    line: "Rust documentation in Vietnamese",
    post: {
      href: "https://blog.duyet.net/tag/rust-tiếng-việt/",
      title: "Rust Tiếng Việt",
    },
  },
  {
    name: "npx skills add duyet/build-agent",
    tag: "AI Skill",
    label: "duyet/build-agent",
    line: "A skill to build, run and scale agents",
    post: {
      href: "https://blog.duyet.net/2026/01/coding-agent/",
      title: "Coding Agents",
    },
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
const featuredProjects = FEATURED.flatMap(({ name, ...rest }) => {
  const item = byName.get(name);
  return item ? [{ item, ...rest }] : [];
});
const moreProjects = MORE_NAMES.flatMap((name) => byName.get(name) ?? []);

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

      <BlogTeaser posts={recentPosts} notes={recentNotes} />
    </>
  );
}
