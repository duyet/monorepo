import { distanceFormat } from "@duyet/libs/date";

const DAY = 86_400_000;

/** How far `date` is from `other`: "22 days earlier", "22 days later". */
export function timeBetween(date: Date | string, other: Date | string): string {
  const [at, from] = [new Date(date), new Date(other)];
  // Posts carry a date and no time, so less than a day apart means no gap.
  if (Math.abs(at.getTime() - from.getTime()) < DAY) return "the same day";
  return `${distanceFormat(at, from)} ${at < from ? "earlier" : "later"}`;
}
