import { archiveTimeline, type TimelineMonth } from "@/lib/archive-timeline";
import { tw } from "@/lib/tw";

const MONTH = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function columnLabel(month: TimelineMonth): string {
  const name = MONTH[month.month];
  if (month.total === 0) return `${name} ${month.year}. No posts.`;
  const posts = month.total === 1 ? "post" : "posts";
  return `${name} ${month.year}. ${month.total} ${posts}.`;
}

/**
 * Full-width strip of how often posts went up, one column per month since the
 * first one. Color is the category. Quiet months are gaps.
 */
export function ArchiveTimeline({
  posts,
  now = new Date(),
}: {
  posts: { date: Date | string; category?: string }[];
  now?: Date;
}) {
  const timeline = archiveTimeline(posts, now);
  if (timeline.months.length === 0) return null;

  const label =
    timeline.fromYear === timeline.toYear
      ? `Posts in ${timeline.fromYear}`
      : `Posts from ${timeline.fromYear} to ${timeline.toYear}`;

  return (
    <figure className="relative left-1/2 mt-8 w-screen -translate-x-1/2">
      <figcaption className="sr-only">{label}, colored by category.</figcaption>
      <div
        className="flex h-7 items-end border-b border-[var(--rd-text-4)]"
        role="img"
        aria-label={label}
      >
        {timeline.months.map((month) => (
          <div
            key={`${month.year}-${month.month}`}
            className="flex h-full min-w-0 flex-1 items-end"
            title={columnLabel(month)}
          >
            {month.total > 0 ? (
              <div
                className="flex w-full flex-col-reverse"
                style={{ height: `${(month.total / timeline.max) * 100}%` }}
              >
                {timeline.categories.map((category) => {
                  const count = month.counts[category.name] ?? 0;
                  if (count === 0) return null;
                  return (
                    <div
                      key={category.name}
                      style={{
                        flexGrow: count,
                        backgroundColor: category.color,
                      }}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="mt-1 flex h-4" aria-hidden="true">
        {timeline.months.map((month) => (
          <div
            key={`${month.year}-${month.month}`}
            className="min-w-0 flex-1 overflow-visible"
          >
            {month.month === 0 ? (
              <span className="whitespace-nowrap font-[family-name:var(--font-mono)] text-[10px] tabular-nums text-[var(--rd-text-3)]">
                {month.year}
              </span>
            ) : null}
          </div>
        ))}
      </div>
      <ul
        className={`${tw.wrap} mt-3 flex list-none flex-wrap gap-x-3 gap-y-1 p-0`}
      >
        {timeline.categories.map((category) => (
          <li
            key={category.name}
            className={`${tw.time} inline-flex items-center gap-1.5`}
          >
            <span
              aria-hidden="true"
              className="inline-block size-2 shrink-0"
              style={{ backgroundColor: category.color }}
            />
            {category.name}
          </li>
        ))}
      </ul>
    </figure>
  );
}
