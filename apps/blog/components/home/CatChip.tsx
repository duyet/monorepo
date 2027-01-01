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
      className={`cat-chip shrink-0 cursor-pointer whitespace-nowrap bg-transparent px-0 py-1 text-[0.8125rem] transition-colors max-sm:py-3 ${
        active
          ? "text-[var(--rd-text)]"
          : "text-[var(--rd-text-3)] hover:text-[var(--rd-text)]"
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
