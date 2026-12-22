import { cn } from "@duyet/libs/utils";
import {
  PROJECT_BACKLINKS,
  referralRel,
  referralTarget,
  withReferral,
} from "@duyet/urls/referral";
import type { ReactNode } from "react";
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
}

interface FooterGroup {
  heading: string;
  items: SiteFooterLink[];
}

function tagged(
  items: SiteFooterLink[],
  source: string,
  campaign: string,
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
    heading: "Apps",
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
      "footer-apps",
    ),
  },
  {
    heading: "Projects",
    items: tagged(
      PROJECT_BACKLINKS.filter((p) => FOOTER_PROJECT_LABELS.has(p.label)).map(
        (p) => ({ label: p.label, href: p.href }),
      ),
      source,
      "footer-projects",
    ),
  },
  {
    heading: "About",
    items: tagged(
      [
        { label: "About", href: "https://duyet.net/about" },
        { label: "Projects", href: "https://duyet.net/projects" },
        { label: "GitHub", href: "https://github.com/duyet" },
        { label: "RSS", href: "https://blog.duyet.net/rss.xml" },
        { label: "Newsletter", href: "https://aidr.today/subscribe" },
      ],
      source,
      "footer-about",
    ),
  },
  {
    heading: "For agents",
    items: tagged(
      [
        { label: "duyetbot", href: "https://duyet.net/about-duyetbot" },
        { label: "MCP server", href: "https://mcp.duyet.net" },
        { label: "llms.txt", href: "https://duyet.net/ls" },
      ],
      source,
      "footer-agents",
    ),
  },
];
}

function FooterCol({ group }: { group: FooterGroup }) {
  return (
    <div>
      <h4 className="m-0 mb-3 font-[family-name:var(--font-mono)] text-[0.75rem] font-normal tracking-[0.04em] text-[var(--rd-text-3)] uppercase">
        {group.heading}
      </h4>
      {group.items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          target={referralTarget(item.href)}
          rel={referralRel(item.href)}
          className="block py-1 text-[0.9375rem] text-[var(--rd-text-2)] no-underline transition-colors hover:text-[var(--rd-text)]"
        >
          {item.label}
        </a>
      ))}
    </div>
  );
}

export function SiteFooter({
  links,
  className,
  children,
  referralSource = "duyet.net",
}: SiteFooterProps) {
  const base = footerGroups(referralSource);
  const groups =
    links && links.length > 0
      ? [...base, { heading: "Links", items: links }]
      : base;

  return (
    <footer className={cn("border-t border-[var(--rd-line)]", className)}>
      <div className="mx-auto max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-14 pb-12">
        <div className="flex flex-wrap justify-between gap-x-16 gap-y-10">
          <div>
            <p className="m-0 mb-3 font-[family-name:var(--font-mono)] text-[1.25rem] tracking-[-0.03em] text-[var(--rd-text)]">
              duyet.net
            </p>
            <SocialHandles />
          </div>
          <div className="grid grid-cols-2 gap-x-14 gap-y-10 sm:grid-cols-4">
            {groups.map((group) => (
              <FooterCol key={group.heading} group={group} />
            ))}
          </div>
        </div>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </footer>
  );
}

export default SiteFooter;
