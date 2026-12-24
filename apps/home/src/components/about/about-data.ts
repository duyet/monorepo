import { DEFAULT_AREAS } from "@duyet/components";
import { addUtmParams } from "../../../app/lib/utm";

const experienceYears = "8+ years";

const focus =
  "Data platforms and data warehouses. Observability that shows whether they are healthy. AI agent workflows on top of that data. Small, sharp tools with clean interfaces.";

const stack =
  "Python, Rust, TypeScript · Spark, Airflow, ClickHouse, BigQuery, Kafka · Kubernetes, AWS, GCP, Cloudflare · LlamaIndex, AI SDK, LangGraph. I used these. I don't write that code now.";

const elsewhere = [
  {
    title: "Résumé",
    description: "Roles, references, and the long-form story.",
    url: addUtmParams("https://cv.duyet.net", "about_page", "resume_card"),
  },
  {
    title: "GitHub",
    description: "Open source across Python, Rust, and TypeScript.",
    url: addUtmParams("https://github.com/duyet", "about_page", "github_card"),
  },
  {
    title: "LinkedIn",
    description: "Professional history and career context.",
    url: addUtmParams(
      "https://linkedin.com/in/duyet",
      "about_page",
      "linkedin_card"
    ),
  },
  {
    title: "Blog",
    description: "Writing on data engineering, AI, and OSS.",
    url: addUtmParams("https://blog.duyet.net", "about_page", "blog_card"),
  },
];

/** About-page wording. Shared area cards stay as they are. */
const ABOUT_COPY: Record<string, string> = {
  "Data Engineering":
    "Data platforms and the warehouse they feed. Pipelines from raw events into tables people can query, with ClickHouse as the OLAP layer.",
  "DevOps & Observability":
    "The signals that say whether the platform is healthy: logs, traces, and usage, kept close to the warehouse.",
  "AI Agent Engineering":
    "AI agent workflows on that data. Routing, evaluation, and a loop that keeps running after the first demo.",
  "Frontend & UI":
    "Small, sharp tools with clean interfaces. Narrow on purpose, so the page stays easy to read.",
};

const ABOUT_ORDER = [
  "Data Engineering",
  "DevOps & Observability",
  "AI Agent Engineering",
  "Frontend & UI",
  "Cloud Infrastructure",
  "Backend & APIs",
  "Open Source",
];

const expertise = [...DEFAULT_AREAS]
  .sort((a, b) => ABOUT_ORDER.indexOf(a.title) - ABOUT_ORDER.indexOf(b.title))
  .map((a) => ({
    area: a.title,
    yr: `${a.years} yr`,
    desc: ABOUT_COPY[a.title] ?? a.description,
    tools: a.tags.filter((tag) => !/claude|codex|grok/i.test(tag)),
  }));

const techStack = [
  {
    g: "Languages",
    icon: "code",
    items: ["Python", "Rust", "TypeScript", "SQL"],
  },
  {
    g: "Data",
    icon: "disk",
    items: [
      "ClickHouse",
      "Spark",
      "Airflow",
      "BigQuery",
      "Kafka",
      "dbt",
      "DuckDB",
    ],
  },
  {
    g: "Cloud & Infra",
    icon: "server",
    items: ["Kubernetes", "AWS", "GCP", "Cloudflare", "Terraform"],
  },
  {
    g: "AI & Agents",
    icon: "bot",
    items: ["LangGraph", "LlamaIndex", "AI SDK"],
  },
];

export { elsewhere, experienceYears, expertise, focus, stack, techStack };
