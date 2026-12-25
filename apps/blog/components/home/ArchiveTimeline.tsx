import { archiveTimeline, type TimelineMonth } from "@/lib/archive-timeline";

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
  const parts = Object.entries(month.counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([category, count]) => `${category} ${count}`);
  return `${name} ${month.year}. ${month.total} ${posts}. ${parts.join(", ")}.`;
}

/** Keep the label on screen when the column is at either edge. */
function tipAlign(index: number, count: number): string {
  if (index < 8) return "left-0";
  if (index > count - 9) return "right-0";
  return "left-1/2 -translate-x-1/2";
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
    <figure className="relative left-1/2 mt-8 box-border w-screen -translate-x-1/2 px-4 sm:px-8">
      <figcaption className="sr-only">{label}.</figcaption>
      <div
        className="flex h-12 items-end border-b border-[var(--rd-text-4)]"
        role="img"
        aria-label={label}
      >
        {timeline.months.map((month, index) => (
          <div
            key={`${month.year}-${month.month}`}
            className="group relative flex h-full min-w-0 flex-1 items-end"
          >
            <div
              role="tooltip"
              className={`pointer-events-none absolute bottom-full z-20 mb-1.5 hidden w-max max-w-56 border border-[var(--rd-text-4)] bg-[var(--rd-bg)] px-2 py-1.5 text-left group-hover:block ${tipAlign(index, timeline.months.length)}`}
            >
              <p className="m-0 font-[family-name:var(--font-mono)] text-[11px] text-[var(--rd-text)]">
                {columnLabel(month)}
              </p>
            </div>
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
    </figure>
  );
}
