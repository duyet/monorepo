function CatChip({
  name,
  count,
  active,
  onClick,
}: {
  name: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b bg-transparent px-0 py-3 font-[family-name:var(--font-mono)] text-[0.75rem] uppercase tracking-[0.02em] transition-colors ${
        active
          ? "border-[var(--rd-text)] text-[var(--rd-text)]"
          : "border-transparent text-[var(--rd-text-3)] hover:text-[var(--rd-text)]"
      }`}
      onClick={onClick}
    >
      {name}
      {count != null && (
        <span className="ml-1 text-[var(--rd-text-4)]">{count}</span>
      )}
    </button>
  );
}

export { CatChip };
