/** Shared Tailwind class strings for every app. */
const MONO = "font-[family-name:var(--font-mono)]";
const BTN =
  "inline-flex h-8 items-center justify-center px-3 text-[0.8125rem] font-medium no-underline transition-colors";

export const tw = {
  wrap: "mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)]",
  /** Title of an index page: small and in mono. */
  display: `m-0 ${MONO} text-[1.375rem] font-normal tracking-[-0.03em] leading-[1.3] text-[var(--rd-text)] text-balance`,
  pageTitle:
    "m-0 text-[1.75rem] font-medium tracking-[-0.025em] leading-[1.2] text-[var(--rd-text)] text-balance",
  secTitle:
    "m-0 text-[0.9375rem] font-medium leading-[1.5] text-[var(--rd-text)]",
  lead: "mt-2 mb-0 text-[0.9375rem] leading-[1.6] text-[var(--rd-text-2)] text-pretty",
  leadBare: "text-[0.9375rem] leading-[1.6] text-[var(--rd-text-2)]",
  story:
    "grid gap-3.5 text-[0.9375rem] leading-[1.65] text-[var(--rd-text)] text-pretty",
  link: "inline-flex items-center gap-1 text-[0.8125rem] text-[var(--rd-text-3)] no-underline hover:text-[var(--rd-text)]",
  btnPrimary: `${BTN} bg-[var(--rd-text)] text-[var(--rd-bg)] hover:bg-[var(--rd-text-2)]`,
  btnGhost: `${BTN} bg-[var(--rd-surface)] text-[var(--rd-text)] hover:bg-[var(--rd-surface-2)]`,
  ulink:
    "text-[var(--rd-text)] underline decoration-[var(--rd-text-4)] underline-offset-[3px] hover:decoration-[var(--rd-text)]",
  label: `inline-flex items-center bg-[var(--rd-surface-2)] px-1.5 py-0.5 ${MONO} text-[0.75rem] text-[var(--rd-text-2)]`,
  secHead: "mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1",
  eyebrow: "m-0 mb-2 text-[0.8125rem] text-[var(--rd-text-3)]",
  card: "bg-[var(--rd-surface)]",
  /** Space inside a card. */
  cardPad: "p-5 sm:p-6",
  /** Space inside a small card: a list item, a menu, half a phone wide. */
  cardPadSm: "p-4",
  time: `${MONO} text-[0.75rem] text-[var(--rd-text-3)]`,
  close: "mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-12",
  closeTitle:
    "m-0 text-[0.9375rem] font-medium leading-[1.5] text-[var(--rd-text)]",
  closeActions: "mt-3 flex flex-wrap items-center gap-2",
  pageHead: "pt-12 pb-8",
  mono: `${MONO} text-[0.75rem] text-[var(--rd-text-3)]`,
  heroMeta: `mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 ${MONO} text-[0.75rem] text-[var(--rd-text-3)]`,
  section: "mt-12",
  row: "group grid items-baseline gap-x-3 py-1 text-inherit no-underline max-sm:py-[0.5625rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]",
  rowLead: `${MONO} text-[0.75rem] whitespace-nowrap tabular-nums text-[var(--rd-text-3)]`,
  rowTitle:
    "text-[0.9375rem] leading-[1.5] text-[var(--rd-text)] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline",
  rowDesc: "text-[0.9375rem] leading-[1.5] text-[var(--rd-text-3)]",
  rowMeta: `whitespace-nowrap ${MONO} text-[0.75rem] text-[var(--rd-text-3)]`,
} as const;
