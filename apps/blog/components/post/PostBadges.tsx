import { dateFormat } from "@duyet/libs/date";

interface IsNewPostProps {
  date: Date | undefined;
}

export function IsNewPost({ date }: IsNewPostProps) {
  const today = new Date();

  if (!date || dateFormat(date, "yyyy-MM") !== dateFormat(today, "yyyy-MM")) {
    return null;
  }

  return (
    <span className="ml-2 rounded-full bg-blue-100 dark:bg-[var(--rd-accent)] px-2 py-0.5 text-xs font-medium text-blue-800 dark:text-[var(--rd-bg)]">
      New
    </span>
  );
}

interface IsFeaturedProps {
  featured: boolean;
}

export function IsFeatured({ featured }: IsFeaturedProps) {
  if (!featured) {
    return null;
  }

  return (
    <span className="ml-2 rounded-full bg-purple-100 dark:bg-[var(--rd-surface-2)] px-2 py-0.5 text-xs font-medium text-purple-800 dark:text-[var(--rd-accent)]">
      Featured
    </span>
  );
}
