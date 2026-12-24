import { Reveal } from "@duyet/components";
import { ogMeta } from "@duyet/config/og";
import { createFileRoute, Link } from "@tanstack/react-router";
import { addUtmParams } from "../../app/lib/utm";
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
import { PreviewLink, ProductPreview } from "../components/about/PreviewLink";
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

const page = "mx-auto w-full max-w-[47.5rem] px-[var(--rd-pad)]";

function AboutPage() {
  return (
    <div>
      <section>
        <div className="mx-auto grid w-full max-w-[56rem] items-stretch gap-8 px-[var(--rd-pad)] pt-12 md:grid-cols-[minmax(0,1fr)_20rem]">
          <Reveal>
            <div className="min-w-0">
              <div className={tw.story}>
                <h1 className="m-0 font-normal text-[length:inherit] leading-[inherit] tracking-normal">
                  I&apos;m Duyet. {experienceYears} across data platforms, the
                  warehouse, and observability.
                </h1>
                <p className="m-0">
                  Those years are how I tell an agent to build something that
                  works and stays efficient. I know how to build the agent too,
                  and how to leave it running on its own.
                </p>
                <p className="m-0">
                  <PreviewLink
                    href={addUtmParams(
                      "https://blog.duyet.net/2026/09/i-dont-read-code-anymore/",
                      "about_page",
                      "dont_read_code"
                    )}
                    image="https://blog.duyet.net/og/2026-09-i-dont-read-code-anymore.png"
                    caption="The post."
                  >
                    I no longer read code
                  </PreviewLink>
                  . I still ship a lot of useful things.
                </p>
                <p className="m-0">
                  I started with{" "}
                  <PreviewLink
                    href="/about-duyetbot"
                    internal
                    picture={
                      <AtelierMark
                        variant="astrolabe"
                        palette="Slate"
                        seed={5}
                        className="h-28"
                      />
                    }
                    caption="The agent that builds with me."
                  >
                    duyetbot
                  </PreviewLink>
                  . It helps me build, and it automates most of the work.
                </p>
                <p className="m-0">
                  Related work includes{" "}
                  <PreviewLink
                    href={addUtmParams(
                      "https://chmonitor.dev",
                      "about_page",
                      "chmonitor"
                    )}
                    image="/screenshots/ch-monitor-hero.webp"
                    caption="ClickHouse monitoring, built for data engineering."
                  >
                    chmonitor.dev
                  </PreviewLink>
                  , built for data engineering. And a small company I run
                  maintains{" "}
                  <PreviewLink
                    href={addUtmParams(
                      "https://anyrouter.dev",
                      "about_page",
                      "anyrouter"
                    )}
                    picture={<ProductPreview name="AnyRouter" size="panel" />}
                    caption="An LLM gateway. Agents run it."
                  >
                    anyrouter.dev
                  </PreviewLink>
                  , an LLM gateway with real revenue,{" "}
                  <PreviewLink
                    href={addUtmParams(
                      "https://aidr.today",
                      "about_page",
                      "aidr"
                    )}
                    picture={<ProductPreview name="AI;DR" />}
                    caption="The day's AI stories."
                  >
                    AI;DR
                  </PreviewLink>{" "}
                  (with an{" "}
                  <PreviewLink
                    href={addUtmParams(
                      "https://aidr.today/ios",
                      "about_page",
                      "aidr_ios"
                    )}
                    picture={<ProductPreview name="AI;DR" />}
                    caption="AI;DR on iPhone."
                  >
                    iOS app
                  </PreviewLink>
                  ),{" "}
                  <PreviewLink
                    href={addUtmParams(
                      "https://templatebot.lol",
                      "about_page",
                      "templatebot"
                    )}
                    picture={<ProductPreview name="Templatebot" />}
                    caption="A marketplace for bot templates."
                  >
                    Templatebot
                  </PreviewLink>
                  , and{" "}
                  <PreviewLink
                    href={addUtmParams(
                      "https://oma.duyet.net",
                      "about_page",
                      "oma"
                    )}
                    picture={<ProductPreview name="OMA" />}
                    caption="A self-hosted control plane for managed agents."
                  >
                    OMA
                  </PreviewLink>{" "}
                  for self-hosted managed agents. Agents run them and keep
                  developing them, with very little of my time.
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
            label="The parts of the platform, on one sheet."
            className="min-h-56 md:min-h-80"
          />
        </div>
      </section>

      <section
        className={`${page} grid items-start gap-8 pt-12 md:grid-cols-2`}
      >
        <article>
          <AtelierMark
            variant="grid"
            palette="Sage"
            seed={11}
            label="Rows in the warehouse."
            className="mb-4 h-28"
          />
          <h2 className={tw.secTitle}>Focus</h2>
          <p className={`${tw.leadBare} mt-1 mb-0`}>{focus}</p>
        </article>
        <article>
          <AtelierMark
            variant="dots"
            palette="Slate"
            seed={17}
            label="Names I used, then set aside."
            className="mb-4 h-28"
          />
          <h2 className={tw.secTitle}>Was my stack</h2>
          <p className={`${tw.leadBare} mt-1 mb-0`}>{stack}</p>
          <div className="mt-4 grid gap-1.5">
            {techStack.map((group) => (
              <div
                key={group.g}
                className="grid gap-x-4 sm:grid-cols-[7.5rem_minmax(0,1fr)]"
              >
                <p className="m-0 text-[0.8125rem] leading-[1.7] text-[var(--rd-text-3)]">
                  {group.g}
                </p>
                <p className="m-0 text-[0.8125rem] leading-[1.7] text-[var(--rd-text-3)]">
                  {group.items.join("  ·  ")}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className={`${page} pt-12`}>
        <Reveal>
          <ExpertiseGrid
            expertise={expertise}
            experienceYears={experienceYears}
          />
        </Reveal>
      </section>

      <section
        className={`${page} grid items-start gap-6 pt-12 md:grid-cols-[7.5rem_minmax(0,1fr)]`}
      >
        <AtelierMark
          variant="collage"
          palette="Sage"
          seed={29}
          label="Other places this work lives."
          className="h-20 md:h-28"
        />
        <Reveal>
          <ElsewhereCards elsewhere={elsewhere} />
        </Reveal>
      </section>

      {/* Closing */}
      <section className={`${page} pt-12`}>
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
