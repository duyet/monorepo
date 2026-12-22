export function CategoryHeader({
  category,
  count,
  className = "",
}: {
  category: string;
  count: number;
  className?: string;
}) {
  return (
    <div className={`mb-1 flex items-baseline gap-2 ${className}`}>
      <h2 className="m-0 text-[0.9375rem] font-medium text-[var(--rd-text)]">
        {category}
      </h2>
      <span className="font-mono text-xs text-[var(--rd-text-3)]">{count}</span>
    </div>
  );
}
