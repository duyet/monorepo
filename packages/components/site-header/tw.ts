/** Native Tailwind only — no custom CSS class names. */
const NAV =
  "font-[family-name:var(--font-mono)] text-[0.8125rem] uppercase tracking-[0.02em] text-(--rd-text-3) no-underline whitespace-nowrap transition-colors hover:text-(--rd-text) aria-[current=page]:text-(--rd-text) data-[active=true]:text-(--rd-text)";

export const twHeader = {
  link: `inline-flex h-8 cursor-pointer items-center gap-1.5 bg-transparent px-2.5 ${NAV}`,
  /** Full-width row in the dropdown and mobile menus. */
  menuLink: `flex h-9 w-full cursor-pointer items-center justify-between gap-1.5 bg-transparent px-3 hover:bg-(--rd-surface-2) ${NAV}`,
  menu: "absolute top-full z-50 mt-2 border border-(--rd-border-2) bg-(--rd-bg) py-1",
  cta: "inline-flex h-9 max-lg:hidden items-center justify-center bg-(--rd-text) px-4 text-[0.875rem] font-medium text-(--rd-bg) no-underline whitespace-nowrap transition-colors hover:bg-(--rd-accent)",
} as const;
