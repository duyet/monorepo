"use client";

import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artAt, BASE_COLOR } from "@duyet/components/art/arts";
import { useEffect, useState } from "react";
import { addUtmParams } from "../../app/lib/utm";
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

/** Art on the left, the logo on a dark shade of the same color on the right. */
function Panel({ item, index }: { item: AppItem; index: number }) {
  const logo = item.showcaseLogo ?? item.logoDark ?? item.logo;
  const art = artAt(index);
  return (
    <div className="grid aspect-[2/1] w-full grid-cols-[minmax(0,1fr)_34%] sm:aspect-[5/2]">
      <ArtCanvas art={art} />
      <div
        className="grid place-items-center px-[12%]"
        style={{
          backgroundColor: `color-mix(in oklab, ${BASE_COLOR[art.palette]} 42%, #0a0a0a)`,
        }}
      >
        {logo ? (
          <img
            src={logo}
            alt={item.name}
            className={
              item.showcaseWordmark
                ? "h-auto w-full"
                : "max-h-[42%] w-[68%] object-contain"
            }
          />
        ) : (
          <span className="text-center font-mono text-[clamp(0.875rem,3vw,1.25rem)] leading-[1.2] tracking-[-0.03em] break-words text-white">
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
      {/* Fixed height: the tiles below must not move when the project changes. */}
      <div className="mt-4 mb-4 h-[7.5rem] overflow-hidden sm:h-[4.75rem]">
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

      <div className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3">
        {featured.map(({ item, tag, label }, i) => (
          <a
            key={item.name}
            href={hrefOf(item, "selected")}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className="group min-w-0 text-inherit no-underline last:max-sm:col-span-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]"
          >
            <ArtCanvas art={artAt(i)} play="hover" className="h-28 sm:h-32" />
            <span className="mt-2 block truncate text-[0.9375rem] leading-[1.4] font-medium text-[var(--rd-text)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
              {label}
            </span>
            <span className="block text-[0.8125rem] text-[var(--rd-text-3)]">
              {tag}
            </span>
          </a>
        ))}
      </div>

      {more.length > 0 ? (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {more.map((item) => (
            <a
              key={item.name}
              href={hrefOf(item, "more")}
              target="_blank"
              rel="noopener noreferrer"
              className={tw.btnGhost}
            >
              {item.name}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
