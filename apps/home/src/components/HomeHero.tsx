import { DuyetLogo } from "@duyet/components";
import { Split } from "@duyet/components/editorial/Split";
import { tw } from "../lib/tw";
import { HeroStory } from "./HeroStory";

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
    <Split
      className="pt-[clamp(2.5rem,7vw,5.5rem)]"
      rail={
        <DuyetLogo
          tone="auto"
          format="svg"
          className="-ml-[13px] h-20 w-20 bg-none lg:-ml-[18px] lg:h-28 lg:w-28"
          imgClassName="block h-full w-full object-contain"
          alt="duyet.net"
        />
      }
    >
      <h1 className={tw.display}>AI/Data Engineer</h1>
      <p className={`${tw.leadBare} mt-3 mb-7`}>
        Building agent workflows and the data platform underneath them.
      </p>
      <HeroStory />
      <nav
        className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2"
        aria-label="Social"
      >
        {SOCIALS.map(({ href, domain, label }) => (
          <a key={href} href={href} className={tw.link}>
            <img
              className="h-3.5 w-3.5 shrink-0 object-contain"
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
              alt=""
              width={14}
              height={14}
            />
            {label}
          </a>
        ))}
      </nav>
    </Split>
  );
}
