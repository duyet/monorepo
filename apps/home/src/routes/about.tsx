import { Reveal } from "@duyet/components";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AtelierMark } from "../components/about/AtelierMark";
import {
  elsewhere,
  experienceYears,
  expertise,
  focus,
  stack,
  techStack,
} from "../components/about/about-data";
import { ElsewhereCards } from "../components/about/ElsewhereCards";
import { ExpertiseGrid } from "../components/about/ExpertiseGrid";
import { VibeCodingBento } from "../components/about/VibeCodingBento";
import { SITE_OG_IMAGE, SITE_OG_IMAGE_ALT, SITE_URL } from "../lib/og";
import { tw } from "../lib/tw";

const contentLastModified = "2026-12-24";

const ABOUT_TITLE = "About Duyet | Senior Data & AI Engineer";
const ABOUT_DESCRIPTION = `Senior Data & AI Engineer with ${experienceYears} of experience building data platforms, data warehouses, observability, and AI agent workflows.`;

const profilePageJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  dateCreated: "2020-01-01",
  dateModified: contentLastModified,
  mainEntity: {
    "@type": "Person",
    name: "Duyet Le",
    jobTitle: "Senior Data & AI Engineer",
    email: "me@duyet.net",
    url: "https://duyet.net",
    sameAs: [
      "https://github.com/duyet",
      "https://linkedin.com/in/duyet",
      "https://blog.duyet.net",
    ],
    description: ABOUT_DESCRIPTION,
    knowsAbout: [
      "Data Platform",
      "Data Warehouse",
      "Observability",
      "AI Agent Workflows",
      "Data Engineering",
      "Platform Engineering",
      "LlamaIndex",
      "AI SDK",
      "LangGraph",
      "ClickHouse",
      "Apache Spark",
      "Apache Airflow",
      "Python",
      "Rust",
      "TypeScript",
      "Kubernetes",
      "AWS",
      "GCP",
      "Kafka",
      "BigQuery",
      "Helm",
      "Distributed Systems",
      "Cloud Computing",
      "Data Warehousing",
      "Machine Learning Infrastructure",
      "DevOps",
    ],
    worksFor: {
      "@type": "Organization",
      name: "Cartrack",
      url: "https://cartrack.us",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "University of Information Technology",
    },
  },
});

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: ABOUT_TITLE },
      {
        name: "description",
        content: ABOUT_DESCRIPTION,
      },
      ...ogMeta({
        url: `${SITE_URL}/about`,
        title: ABOUT_TITLE,
        description: ABOUT_DESCRIPTION,
        image: SITE_OG_IMAGE,
        imageAlt: SITE_OG_IMAGE_ALT,
      }),
    ],
    links: [{ rel: "canonical", href: "https://duyet.net/about" }],
    scripts: [
      {
        type: "application/ld+json",
        children: profilePageJsonLd,
      },
    ],
  }),
});

function AboutPage() {
  return (
    <div>
      <section>
        <div
          className={`${tw.wrap} grid items-stretch gap-8 pt-12 md:grid-cols-[minmax(0,40rem)_15rem]`}
        >
          <Reveal>
            <div className="min-w-0">
              <p className={tw.eyebrow}>About</p>
              <h1 className={`${tw.pageTitle} mb-7`}>
                Data platforms, warehouses, and the workflows on top.
              </h1>
              <div className={tw.story}>
                <p className="m-0">
                  I&apos;m Duyet. I build the data platform and the warehouse it
                  feeds, then the observability that shows whether that system
                  is healthy.
                </p>
                <p className="m-0">
                  On top of the warehouse I design AI agent workflows: routing,
                  evaluation, and a loop that keeps running. I still steer the
                  architecture and review the result.
                </p>
                <p className="m-0">
                  The rest is small, sharp tools with clean interfaces. They
                  stay narrow so each one is easy to use.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="https://cv.duyet.net"
                  className={tw.btnPrimary}
                  target="_blank"
                  rel="noreferrer"
                >
                  Resume
                </a>
                <Link to="/contact" className={tw.btnGhost}>
                  Contact
                </Link>
              </div>
            </div>
          </Reveal>
          <AtelierMark
            variant="collage"
            palette="Clay"
            seed={3}
            className="block h-40 md:h-full md:min-h-64"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-[var(--rd-maxw)] items-stretch gap-6 px-[var(--rd-pad)] pt-12 md:grid-cols-[9.5rem_minmax(0,1fr)]">
        <AtelierMark
          variant="dots"
          palette="Sage"
          seed={11}
          className="block h-24 md:h-full md:min-h-28"
        />
        <Reveal>
          <div className="grid gap-8 sm:grid-cols-2">
            <article>
              <h2 className={tw.secTitle}>Focus</h2>
              <p className={`${tw.leadBare} mt-1 mb-0`}>{focus}</p>
            </article>
            <article>
              <h2 className={tw.secTitle}>Stack</h2>
              <p className={`${tw.leadBare} mt-1 mb-0`}>{stack}</p>
            </article>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-[var(--rd-maxw)] items-start gap-6 px-[var(--rd-pad)] pt-12 md:grid-cols-[minmax(0,1fr)_11rem]">
        <Reveal>
          <VibeCodingBento techStack={techStack} />
        </Reveal>
        <AtelierMark
          variant="astrolabe"
          palette="Slate"
          seed={19}
          className="block h-28 md:h-44"
        />
      </section>

      <section className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-12">
        <AtelierMark
          variant="grid"
          palette="Clay"
          seed={23}
          className="mb-6 block h-20"
        />
        <Reveal>
          <ExpertiseGrid
            expertise={expertise}
            experienceYears={experienceYears}
          />
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-[var(--rd-maxw)] items-start gap-6 px-[var(--rd-pad)] pt-12 md:grid-cols-[7.5rem_minmax(0,1fr)]">
        <AtelierMark
          variant="dots"
          palette="Slate"
          seed={29}
          className="block h-20 md:h-28"
        />
        <Reveal>
          <ElsewhereCards elsewhere={elsewhere} />
        </Reveal>
      </section>

      {/* Closing */}
      <section className={tw.close}>
        <h2 className={tw.closeTitle}>
          Prefer the long-form{" "}
          <a
            href="https://cv.duyet.net"
            className="text-inherit underline decoration-[var(--rd-text-4)] underline-offset-[0.14em] hover:decoration-[var(--rd-accent)]"
            target="_blank"
            rel="noreferrer"
          >
            résumé
          </a>
          , or just say hi.
        </h2>
        <div className={tw.closeActions}>
          <a
            href="https://cv.duyet.net"
            className={tw.btnPrimary}
            target="_blank"
            rel="noreferrer"
          >
            Resume
          </a>
          <Link to="/contact" className={tw.btnGhost}>
            Contact
          </Link>
        </div>
      </section>
    </div>
  );
}
