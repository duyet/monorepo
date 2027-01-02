/** Value formatting helpers. */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** "2026-05-25T20:30:00Z" -> "2026-05-25" (truncates, never reinterprets) */
export function isoDate(iso: string): string {
  return iso.split("T")[0];
}

/** Date -> "2026-05-25" (UTC day boundary) */
export function isoDateOf(date: Date): string {
  return isoDate(date.toISOString());
}

/** Whole days elapsed from `start` to `end`, floored. */
export function daysBetween(start: Date, end: Date): number {
  return Math.floor((end.getTime() - start.getTime()) / MS_PER_DAY);
}

/** A new Date `days` before `reference`. */
export function daysBefore(reference: Date, days: number): Date {
  return new Date(reference.getTime() - days * MS_PER_DAY);
}
