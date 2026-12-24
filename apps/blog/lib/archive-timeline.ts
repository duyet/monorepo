/** One month on the archive strip, including months with no posts. */
export interface TimelineMonth {
  year: number;
  month: number;
  total: number;
  /** Category name to post count. Only categories that posted this month. */
  counts: Record<string, number>;
}

export interface TimelineCategory {
  name: string;
  count: number;
  color: string;
}

export interface ArchiveTimeline {
  months: TimelineMonth[];
  categories: TimelineCategory[];
  max: number;
  fromYear: number;
  toYear: number;
}

const CATEGORY_COLOR: Record<string, string> = {
  Javascript: "#e2a30a",
  Data: "#1f8a78",
  Web: "#3c6ec4",
  News: "#8e95a0",
  Rust: "#e06a2c",
  "Machine Learning": "#7b5ea8",
  "Data Engineering": "#3d88a8",
  AI: "#d24b78",
  Project: "#6f9a3c",
  Linux: "#a08444",
  Git: "#c4473a",
  Productivity: "#c98462",
  "Software Engineering": "#5d6e99",
  Story: "#a85d86",
  Infrastructure: "#2f8f86",
};

const SPARE_COLORS = [
  "#c47b2b",
  "#3f8f7a",
  "#5b6db5",
  "#b85c78",
  "#7d8a3a",
  "#3d8eb0",
];

/** A stable color for a category, including ones that show up later. */
export function categoryColor(name: string): string {
  const known = CATEGORY_COLOR[name];
  if (known) return known;
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 33 + name.charCodeAt(i)) >>> 0;
  }
  return SPARE_COLORS[hash % SPARE_COLORS.length];
}

function monthIndex(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

function asDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

/**
 * One column per month from the first post through the later of today and the
 * newest post. Empty months stay, so a quiet year reads as a gap.
 */
export function archiveTimeline(
  posts: { date: Date | string; category?: string }[],
  now = new Date()
): ArchiveTimeline {
  const dated = posts
    .map((post) => ({
      date: asDate(post.date),
      category: post.category?.trim() || "Other",
    }))
    .filter((post) => !Number.isNaN(post.date.getTime()));

  if (dated.length === 0) {
    return { months: [], categories: [], max: 0, fromYear: 0, toYear: 0 };
  }

  const start = Math.min(...dated.map((post) => monthIndex(post.date)));
  const end = Math.max(
    monthIndex(now),
    ...dated.map((post) => monthIndex(post.date))
  );
  const months: TimelineMonth[] = [];
  for (let index = start; index <= end; index++) {
    months.push({
      year: Math.floor(index / 12),
      month: index % 12,
      total: 0,
      counts: {},
    });
  }

  const totals = new Map<string, number>();
  for (const post of dated) {
    const column = months[monthIndex(post.date) - start];
    column.counts[post.category] = (column.counts[post.category] ?? 0) + 1;
    column.total += 1;
    totals.set(post.category, (totals.get(post.category) ?? 0) + 1);
  }

  const categories = [...totals.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count, color: categoryColor(name) }));

  return {
    months,
    categories,
    max: Math.max(...months.map((month) => month.total)),
    fromYear: months[0].year,
    toYear: months[months.length - 1].year,
  };
}
