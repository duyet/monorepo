"use client";

import { Row } from "@duyet/components/editorial/Row";
import { useEffect, useState } from "react";
import { addUtmParams } from "../../app/lib/utm";
import { panelFor } from "../data/panels";
import type { AppItem } from "../data/projects";
import { tw } from "../lib/tw";
import { ProjectBlogLinks } from "./ProjectBlogLinks";

const STEP_MS = 5200;

function outboundLinks(
  item: AppItem,
  primaryHref: string
): { label: string; href: string }[] {
  const links: { label: string; href: string }[] = [];
  if (item.host !== "github.com") {
    links.push({ label: item.domain || item.host, href: primaryHref });
  }
  if (item.repo) {
    links.push({ label: "GitHub", href: item.repo });
  } else if (item.host === "github.com") {
    links.push({ label: "GitHub", href: primaryHref });
  }
  for (const extra of item.extraLinks ?? []) {
    if (!links.some((l) => l.href === extra.href)) links.push(extra);
  }
  return links;
}

interface SelectedWorkShowcaseProps {
  featured: { item: AppItem; tag: string; label: string }[];
  more: AppItem[];
}

/** The logo sits in the calm right third every panel keeps free. */
function Panel({ item, index }: { item: AppItem; index: number }) {
  const logo = item.showcaseLogo ?? item.logoDark ?? item.logo;
  return (
    <div className="relative aspect-[5/2] w-full overflow-hidden bg-[var(--rd-surface)]">
      <img
        src={panelFor(index)}
        alt=""
        width={1280}
        height={512}
        className="block h-full w-full object-cover"
      />
      <div className="absolute inset-y-0 right-0 grid w-[33.6%] place-items-center px-[4%]">
        {logo ? (
          <img
            src={logo}
            alt={item.name}
            className={
              item.showcaseWordmark
                ? "h-auto w-full"
                : "max-h-[42%] w-[52%] object-contain"
            }
          />
        ) : (
          <span className="text-center font-mono text-[clamp(0.875rem,3vw,1.25rem)] leading-[1.2] tracking-[-0.03em] text-white">
            {item.domain ?? item.name}
          </span>
        )}
      </div>
    </div>
  );
}

export function SelectedWorkShowcase({
  featured,
  more,
}: SelectedWorkShowcaseProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || featured.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(
      () => setActive((i) => (i + 1) % featured.length),
      STEP_MS
    );
    return () => window.clearTimeout(id);
  }, [active, paused, featured.length]);

  const current = featured[active];
  if (!current) return null;

  const hrefOf = (item: AppItem, slot: string) =>
    addUtmParams(
      item.href,
      "homepage",
      `${item.utmContent}_${slot}`,
      item.host
    );

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Panel item={current.item} index={active} />
      {/* Fixed height: the list below must not move when the project changes. */}
      <div className="mt-3 mb-3 h-[7.5rem] overflow-hidden sm:h-[4.75rem]">
        <p className="m-0 line-clamp-3 text-[0.9375rem] leading-[1.6] text-[var(--rd-text-2)] sm:line-clamp-2">
          {current.item.description}
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-4">
          {outboundLinks(current.item, hrefOf(current.item, "selected")).map(
            (l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={tw.link}
              >
                {l.label}
              </a>
            )
          )}
          <ProjectBlogLinks
            slugs={current.item.blogPosts}
            limit={1}
            linkClassName={tw.link}
          />
        </div>
      </div>

      {featured.map(({ item, tag, label }, i) => (
        <a
          key={item.name}
          href={hrefOf(item, "selected")}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          className={`${tw.row} grid-cols-[minmax(0,1fr)_auto]`}
        >
          <Row
            title={<span className="font-medium">{label}</span>}
            desc={item.description}
            meta={tag}
          />
        </a>
      ))}

      {more.length > 0 ? (
        <p className="m-0 mt-2 text-[0.9375rem] leading-[1.6] text-[var(--rd-text-3)] max-sm:leading-[2.2]">
          Also:{" "}
          {more.map((item, i) => (
            <span key={item.name}>
              {i > 0 ? ", " : ""}
              <a
                href={hrefOf(item, "more")}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--rd-text-2)] no-underline hover:text-[var(--rd-text)]"
              >
                {item.name}
              </a>
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}
