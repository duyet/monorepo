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
    <div className={`mb-3 flex items-center gap-3 ${className}`}>
      <h2 className="m-0 font-mono text-[12px] font-normal uppercase tracking-[0.04em] text-[var(--rd-text-3)]">
        {category}
      </h2>
      <span className="text-[11px] text-[var(--rd-text-3)]">{count}</span>
    </div>
  );
}
