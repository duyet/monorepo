import { cn } from "@duyet/libs/utils";
import {
  PROJECT_BACKLINKS,
  referralRel,
  referralTarget,
  withReferral,
} from "@duyet/urls/referral";
import type { ReactNode } from "react";
import { type ArtName, DARK_ART, PATTERNS } from "./art/patterns";
import { SocialHandles } from "./SocialHandles";

export interface SiteFooterLink {
  label: string;
  href: string;
}

export interface SiteFooterProps {
  /** Legacy escape hatch — appended as an extra group when present. */
  links?: SiteFooterLink[];
  owner?: string;
  className?: string;
  children?: ReactNode;
  /** utm_source / ref for outbound project backlinks. */
  referralSource?: string;
  /** Pattern of the band that closes the page. */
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

const FOOTER_PROJECT_LABELS = new Set([
  "AnyRouter",
  "ClickHouse Monitor",
  "AI;DR",
  "Templatebot",
  "Agent State",
  "OMA",
]);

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
        PROJECT_BACKLINKS.filter((p) => FOOTER_PROJECT_LABELS.has(p.label)).map(
          (p) => ({ label: p.label, href: p.href })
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
          { label: "Newsletter", href: "https://aidr.today/subscribe" },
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
      <span className="flex flex-wrap items-center gap-x-3.5 gap-y-0.5">
        {children}
      </span>
    </div>
  );
}

/** Full-width pattern, drawn as pixels that dissolve into the page. */
function ArtBand({ art, className }: { art: ArtName; className: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-[255px] bg-[length:960px_auto] bg-top bg-no-repeat [image-rendering:pixelated] sm:h-[370px] sm:bg-[length:max(100%,1440px)_auto] print:hidden",
        className
      )}
      style={{ backgroundImage: `url(${PATTERNS[art].src})` }}
    />
  );
}

export function SiteFooter({
  links,
  className,
  children,
  referralSource = "duyet.net",
  art = "daisy",
}: SiteFooterProps) {
  const base = footerGroups(referralSource);
  const groups =
    links && links.length > 0
      ? [...base, { heading: "Links", items: links }]
      : base;

  return (
    <footer className={cn("w-full", className)}>
      <div className="mx-auto flex max-w-[var(--rd-maxw)] flex-col gap-1.5 px-[var(--rd-pad)] pt-14 text-[0.8125rem] leading-[1.6]">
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
            href={withReferral("https://aesthetic.duyet.net", {
              source: referralSource,
              campaign: "footer-art",
              content: PATTERNS[art].title,
            })}
            className={LINK}
          >
            <span className="dark:hidden">{PATTERNS[art].title}</span>
            <span className="hidden dark:inline">
              {PATTERNS[DARK_ART].title}
            </span>
          </a>
        </FooterRow>
        {children ? <div className="mt-4">{children}</div> : null}
      </div>
      <ArtBand art={art} className="dark:hidden" />
      <ArtBand art={DARK_ART} className="hidden dark:block" />
    </footer>
  );
}

export default SiteFooter;
