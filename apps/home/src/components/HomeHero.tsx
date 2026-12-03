import { DuyetLogo } from "@duyet/components";
import { PageHero } from "@duyet/components/editorial/PageHero";
import { tw } from "../lib/tw";
import { HeroStory } from "./HeroStory";

const socialLink =
  "inline-flex items-center gap-[0.32rem] text-[0.875rem] tracking-[-0.01em] text-[var(--rd-text-2)] no-underline hover:text-[var(--rd-accent-ink)]";

const SOCIALS = [
  { href: "https://github.com/duyet", domain: "github.com", label: "duyet" },
  { href: "https://x.com/_duyet", domain: "x.com", label: "_duyet" },
  {
    href: "https://linkedin.com/in/duyet",
    domain: "linkedin.com",
    label: "duyet",
  },
];

export function HomeHero() {
  return (
    <PageHero
      size="display"
      art={{ variant: "wave", size: "band" }}
      title={
        <span className="max-[799px]:text-[clamp(1.7rem,8.2vw,2.35rem)]">
          AI/Data Engineer
        </span>
      }
      aside={
        <DuyetLogo
          tone="auto"
          format="svg"
          className="h-[clamp(6.5rem,13vw,10rem)] w-[clamp(6.5rem,13vw,10rem)] justify-self-end bg-none max-[799px]:absolute max-[799px]:top-0 max-[799px]:right-[var(--rd-pad)] max-[799px]:h-11 max-[799px]:w-11"
          imgClassName="block h-full w-full object-contain"
          alt="duyet.net"
        />
      }
    >
      <p className={`${tw.title} mt-3`}>
        Building agent workflows and the data platform underneath them.
      </p>
      <HeroStory />
      <nav
        className="mt-[clamp(1.2rem,2.2vw,1.7rem)] flex flex-wrap items-center gap-x-5 gap-y-2"
        aria-label="Social"
      >
        {SOCIALS.map(({ href, domain, label }) => (
          <a key={href} href={href} className={socialLink}>
            <img
              className="h-3.5 w-3.5 shrink-0 rounded-[3px] object-contain"
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
              alt=""
              width={14}
              height={14}
            />
            {label}
          </a>
        ))}
      </nav>
    </PageHero>
  );
}
