import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { Row } from "@duyet/components/editorial/Row";
import { addUtmParams } from "../../app/lib/utm";
import { ProjectThumb } from "../components.projects/ProjectThumb";
import { PROJECT_ART } from "../data/project-art";
import type { AppItem } from "../data/projects";
import { stillUrl } from "../lib/stills";
import { tw } from "../lib/tw";

interface SelectedWorkShowcaseProps {
  featured: {
    item: AppItem;
    tag: string;
    label: string;
    line: string;
    post?: { href: string; title: string };
  }[];
  more: AppItem[];
}

/** A small post hanging off the row, on a short stem. */
function PostStem({ href, title }: { href: string; title: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="-mt-1 mb-1.5 ml-[5.375rem] flex items-stretch gap-2 no-underline"
    >
      <span
        aria-hidden="true"
        className="flex w-3 shrink-0 flex-col items-center text-[var(--rd-text-4)]"
      >
        <span className="size-[11px] rounded-[3px] border border-current" />
        <span className="min-h-2 w-px flex-1 bg-current" />
      </span>
      <span className="min-w-0 pt-px text-[0.75rem] leading-[1.35] text-[var(--rd-text-3)] underline decoration-[var(--rd-text-4)] underline-offset-[3px] hover:text-[var(--rd-text)]">
        {title}
      </span>
    </a>
  );
}

/** One moving picture for the first project, then a row for each. */
export function SelectedWorkShowcase({
  featured,
  more,
}: SelectedWorkShowcaseProps) {
  const hrefOf = (item: AppItem, slot: string) =>
    addUtmParams(
      item.href,
      "homepage",
      `${item.utmContent}_${slot}`,
      item.host
    );
  const [{ item: lead }] = featured;
  const { art, logo } = PROJECT_ART[lead.name];

  return (
    <>
      <a
        href={hrefOf(lead, "panel")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={lead.name}
        className="mb-3 block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]"
      >
        <ArtCanvas
          art={art}
          still={stillUrl(art, "panel")}
          className="aspect-[5/2]"
        >
          <span className="absolute inset-0 grid place-items-center">
            <img
              src={`/logos/${logo}`}
              alt=""
              width={120}
              height={120}
              className="aspect-square h-auto w-[18.75%] max-w-[120px] min-w-[72px]"
            />
          </span>
        </ArtCanvas>
      </a>

      {featured.map(({ item, tag, label, line, post }) => (
        <div key={item.href}>
          <a
            href={hrefOf(item, "selected")}
            target="_blank"
            rel="noopener noreferrer"
            className={`${tw.row} grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 py-1.5`}
          >
            <ProjectThumb item={item} small className="h-12 w-[4.5rem]" />
            <Row
              title={<span className="font-medium">{label}</span>}
              desc={line}
              meta={tag}
            />
          </a>
          {post ? (
            <PostStem
              href={addUtmParams(
                post.href,
                "homepage",
                `${item.utmContent}_post`
              )}
              title={post.title}
            />
          ) : null}
        </div>
      ))}

      <p className="m-0 mt-3 text-[0.8125rem] leading-[1.7] text-[var(--rd-text-3)] max-sm:leading-[2.2]">
        Also:{" "}
        {more.map((item, i) => (
          <span key={item.href}>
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
    </>
  );
}
