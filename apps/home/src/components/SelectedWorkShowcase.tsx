import { ArtCanvas } from "@duyet/components/art/ArtCanvas";
import { artAt } from "@duyet/components/art/arts";
import { addUtmParams } from "../../app/lib/utm";
import type { AppItem } from "../data/projects";

/** Projects as tiles: a drawing, a name and one word. */
export function SelectedWorkShowcase({
  featured,
}: {
  featured: { item: AppItem; tag: string; label: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3">
      {featured.map(({ item, tag, label }, i) => (
        <a
          key={item.name}
          href={addUtmParams(
            item.href,
            "homepage",
            `${item.utmContent}_selected`,
            item.host
          )}
          target="_blank"
          rel="noopener noreferrer"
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
  );
}
