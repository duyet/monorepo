/** Native Tailwind only — no custom CSS class names. */
const NAV =
  "text-[0.8125rem] text-(--rd-text-3) no-underline whitespace-nowrap transition-colors hover:text-(--rd-text) aria-[current=page]:text-(--rd-text) data-[active=true]:text-(--rd-text)";

export const twHeader = {
  link: `inline-flex h-8 cursor-pointer items-center gap-1 bg-transparent ${NAV}`,
  /** Full-width row in the dropdown and mobile menus. */
  menuLink: `flex h-9 w-full cursor-pointer items-center justify-between gap-1.5 bg-transparent px-3 hover:bg-(--rd-surface-2) ${NAV}`,
  menu: "absolute top-full z-50 mt-1 bg-(--rd-surface) py-1.5",
} as const;
