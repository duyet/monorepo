import { cn } from "@duyet/libs/utils";
import {
  PROJECT_BACKLINKS,
  referralRel,
  referralTarget,
  withReferral,
} from "@duyet/urls/referral";
import { type ReactNode, useState } from "react";
import { ArtCanvas } from "./art/ArtCanvas";
import { type ArtName, DARK_ART, SITE_ARTS } from "./art/arts";
import { SocialHandles } from "./SocialHandles";

export interface SiteFooterLink {
  label: string;
  href: string;
  /** Small square image before the label. */
  icon?: string;
}

export interface SiteFooterProps {
  /** Legacy escape hatch — appended as an extra group when present. */
  links?: SiteFooterLink[];
  owner?: string;
  className?: string;
  children?: ReactNode;
  /** utm_source / ref for outbound project backlinks. */
  referralSource?: string;
  /** Art of the band that closes the page. */
  art?: ArtName;
}

interface FooterGroup {
  heading: string;
  items: SiteFooterLink[];
}

function tagged(
  items: SiteFooterLink[],
  source: string,
  campaign: string
): SiteFooterLink[] {
  return items.map((item) => ({
    ...item,
    href: withReferral(item.href, { source, campaign, content: item.label }),
  }));
}

/** Projects in the footer, with their logo in apps/home/public/logos. */
const FOOTER_PROJECT_LOGOS: Record<string, string> = {
  AnyRouter: "anyrouter.svg",
  "ClickHouse Monitor": "chmonitor.svg",
  "AI;DR": "aidr.svg",
  Templatebot: "templatebot.svg",
  "Agent State": "agentstate.svg",
  OMA: "oma.svg",
  Summa: "summa.svg",
  Aesthetic: "duyet.svg",
};

function footerGroups(source: string): FooterGroup[] {
  return [
    {
      heading: "Explore",
      items: tagged(
        [
          { label: "Home", href: "https://duyet.net" },
          { label: "Blog", href: "https://blog.duyet.net" },
          { label: "Insights", href: "https://insights.duyet.net" },
          { label: "Homelab", href: "https://homelab.duyet.net" },
          { label: "Photos", href: "https://photos.duyet.net" },
          { label: "CV", href: "https://cv.duyet.net" },
        ],
        source,
        "footer-apps"
      ),
    },
    {
      heading: "Projects",
      items: tagged(
        PROJECT_BACKLINKS.filter((p) => p.label in FOOTER_PROJECT_LOGOS).map(
          (p) => ({
            label: p.label,
            href: p.href,
            icon: `https://duyet.net/logos/${FOOTER_PROJECT_LOGOS[p.label]}`,
          })
        ),
        source,
        "footer-projects"
      ),
    },
    {
      heading: "More",
      items: tagged(
        [
          { label: "About", href: "https://duyet.net/about" },
          { label: "Projects", href: "https://duyet.net/projects" },
          { label: "GitHub", href: "https://github.com/duyet" },
          { label: "RSS", href: "https://blog.duyet.net/rss.xml" },
          {
            label: "Newsletter",
            href: "https://blog.duyet.net/about#subscribe",
          },
        ],
        source,
        "footer-about"
      ),
    },
    {
      heading: "Agents",
      items: tagged(
        [
          { label: "duyetbot", href: "https://duyet.net/about-duyetbot" },
          { label: "MCP server", href: "https://mcp.duyet.net" },
          { label: "llms.txt", href: "https://duyet.net/ls" },
        ],
        source,
        "footer-agents"
      ),
    },
  ];
}

const LINK =
  "text-[var(--rd-text)] no-underline decoration-[var(--rd-text-4)] underline-offset-[3px] hover:underline max-sm:py-1";

function FooterRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="w-[72px] shrink-0 text-[var(--rd-text-3)]">{label}</span>
      <span className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {children}
      </span>
    </div>
  );
}

const ART_SOURCE =
  "https://github.com/duyet/monorepo/tree/main/packages/components/art";

/** Full-width art, drawn as pixels that dissolve into the page. */
function ArtBand({
  art,
  seed,
  className,
}: {
  art: ArtName;
  seed: number;
  className: string;
}) {
  return (
    <ArtCanvas
      art={{ ...SITE_ARTS[art], seed: SITE_ARTS[art].seed + seed }}
      look="band"
      className={cn(
        "mt-12 h-[255px] sm:mt-16 sm:h-[370px] print:hidden",
        className
      )}
    />
  );
}

export function SiteFooter({
  links,
  className,
  children,
  referralSource = "duyet.net",
  art = "garden",
}: SiteFooterProps) {
  const base = footerGroups(referralSource);
  const groups =
    links && links.length > 0
      ? [...base, { heading: "Links", items: links }]
      : base;

  const [seed, setSeed] = useState(0);

  return (
    <footer className={cn("w-full", className)}>
      <div className="mx-auto flex max-w-[var(--rd-maxw)] flex-col gap-3.5 px-[var(--rd-pad)] pt-14 text-[0.8125rem] leading-[1.6]">
        {groups.map((group) => (
          <FooterRow key={group.heading} label={group.heading}>
            {group.items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target={referralTarget(item.href)}
                rel={referralRel(item.href)}
                className={LINK}
              >
                {item.icon ? (
                  <img
                    src={item.icon}
                    alt=""
                    width={14}
                    height={14}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "mr-1.5 inline-block size-3.5 align-[-0.125em]",
                      // A white mark without its own tile.
                      item.icon.endsWith("/anyrouter.svg") &&
                        "rounded-[3px] bg-[#111] p-[2px]"
                    )}
                  />
                ) : null}
                {item.label}
              </a>
            ))}
          </FooterRow>
        ))}
        <FooterRow label="Social">
          <SocialHandles />
        </FooterRow>
        <FooterRow label="Art">
          <a
            href={ART_SOURCE}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            <span className="dark:hidden">{SITE_ARTS[art].title}</span>
            <span className="hidden dark:inline">
              {SITE_ARTS[DARK_ART].title}
            </span>
            , drawn in code
          </a>
          <button
            type="button"
            onClick={() => setSeed((n) => n + 1)}
            className={cn(LINK, "cursor-pointer border-0 bg-transparent p-0")}
          >
            Shuffle
          </button>
          <a
            href={withReferral("https://aesthetic.duyet.net", {
              source: referralSource,
              campaign: "footer-art",
              content: SITE_ARTS[art].title,
            })}
            className={LINK}
          >
            More patterns
          </a>
        </FooterRow>
        {children ? <div className="mt-4">{children}</div> : null}
      </div>
      <ArtBand art={art} seed={seed} className="dark:hidden" />
      <ArtBand art={DARK_ART} seed={seed} className="hidden dark:block" />
    </footer>
  );
}

export default SiteFooter;
