import { PageHero } from "@duyet/components/editorial/PageHero";
import { SubscribeCapture } from "@duyet/components/subscribe/SubscribeCapture";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties, ReactElement } from "react";
import {
  BlogIcon,
  GithubIcon,
  LinkedInIcon,
  ResumeIcon,
} from "@/components/icons";
import { buildListHead } from "@/lib/head";
import { tw } from "@/lib/tw";

export const Route = createFileRoute("/about")({
  head: () =>
    buildListHead({
      title: "About",
      description: "About Duyet Le — Sr. Data Engineer.",
      path: "/about",
    }),
  component: About,
});

interface LinkItem {
  icon: () => React.JSX.Element;
  title: string;
  description: string;
  url: string;
}

const links: LinkItem[] = [
  {
    icon: ResumeIcon,
    title: "Resume",
    description:
      "Experience building scalable data infrastructure and leading engineering teams.",
    url: "https://cv.duyet.net",
  },
  {
    icon: GithubIcon,
    title: "GitHub",
    description:
      "Open source contributions and personal projects in Python, Rust, and TypeScript.",
    url: "https://github.com/duyet",
  },
  {
    icon: LinkedInIcon,
    title: "LinkedIn",
    description:
      "Professional network and career highlights in data engineering.",
    url: "https://linkedin.com/in/duyet",
  },
  {
    icon: BlogIcon,
    title: "Blog home",
    description:
      "Technical writing on data engineering, distributed systems, and open source.",
    url: "/",
  },
];

const skills = [
  {
    name: "Python",
    link: "https://github.com/duyet?utf8=%E2%9C%93&tab=repositories&q=&type=public&language=python",
  },
  {
    name: "Rust",
    link: "https://github.com/duyet?utf8=%E2%9C%93&tab=repositories&q=&type=public&language=rust",
  },
  {
    name: "Javascript",
    link: "https://github.com/duyet?utf8=%E2%9C%93&tab=repositories&q=&type=public&language=javascript",
  },
  { name: "Spark" },
  { name: "Airflow", link: "https://blog.duyet.net/tag/airflow/" },
  { name: "AWS" },
  { name: "GCP" },
];

function About(): ReactElement {
  return (
    <div>
      <PageHero
        eyebrow="Colophon"
        title="About"
        lead="Data engineer with 6+ years of experience. Comfortable across data engineering concepts, best practices, and modern cloud platforms."
      />

      <div className={`${tw.wrap} pt-8 pb-20`}>
        <section className="max-w-2xl" aria-label="Profile links">
          {links.map((link, i) => {
            const Icon = link.icon;
            const isExternal = link.url.startsWith("http");
            const style: CSSProperties = { animationDelay: `${i * 50}ms` };
            const content = (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-base font-medium text-foreground tracking-[-0.005em] flex items-center gap-3">
                    <Icon />
                    {link.title}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                    {isExternal ? "External →" : "Open →"}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[color:var(--rd-text-2)]">
                  {link.description}
                </p>
              </>
            );
            return isExternal ? (
              <a
                key={link.title}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-5 py-4 mb-3 bg-card border border-border rounded-[var(--radius)] no-underline text-inherit text-[0.9375rem] transition-colors hover:border-foreground hover:bg-muted focus-visible:outline-none focus-visible:border-foreground focus-visible:bg-muted editorial-enter"
                style={style}
              >
                {content}
              </a>
            ) : (
              <Link
                key={link.title}
                to={link.url as "/"}
                className="block px-5 py-4 mb-3 bg-card border border-border rounded-[var(--radius)] no-underline text-inherit text-[0.9375rem] transition-colors hover:border-foreground hover:bg-muted focus-visible:outline-none focus-visible:border-foreground focus-visible:bg-muted editorial-enter"
                style={style}
              >
                {content}
              </Link>
            );
          })}
        </section>

        {/* The footer's Newsletter link on every site points here. */}
        <section
          id="subscribe"
          className="mt-12 max-w-2xl scroll-mt-20"
          aria-label="Newsletter"
        >
          <SubscribeCapture source="blog" variant="inline" />
        </section>

        <section className="mt-12 max-w-2xl" aria-label="Skills and stacks">
          <h2 className="sec-title mb-4 text-[0.9375rem] font-medium text-[color:var(--rd-text)]">
            Skills &amp; stacks
          </h2>
          <p className="text-sm leading-relaxed text-[color:var(--rd-text-2)]">
            {skills.map((s, i) => (
              <span key={s.name}>
                {s.link ? (
                  <a
                    href={s.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--rd-text)] underline decoration-[color:var(--rd-border-2)] decoration-1 underline-offset-4 transition-colors hover:decoration-[color:var(--rd-accent)]"
                  >
                    {s.name}
                  </a>
                ) : (
                  <span className="text-[color:var(--rd-text)]">{s.name}</span>
                )}
                {i < skills.length - 1 && (
                  <span className="text-[color:var(--rd-text-3)]"> · </span>
                )}
              </span>
            ))}
          </p>
        </section>
      </div>
    </div>
  );
}
