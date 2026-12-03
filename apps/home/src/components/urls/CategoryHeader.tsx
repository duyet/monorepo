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
      <h2 className="m-0 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--rd-text-3)]">
        {category}
      </h2>
      <span className="text-[11px] text-[var(--rd-text-3)]">{count}</span>
    </div>
  );
}
