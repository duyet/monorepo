/** Shared Tailwind class strings for home + blog. */
const MONO = "font-[family-name:var(--font-mono)]";
const BTN =
  "inline-flex h-9 items-center justify-center px-4 text-[0.875rem] font-medium no-underline transition-colors";

export const tw = {
  wrap: "mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)]",
  /** Site name on an index page. The one place a title is set in mono. */
  display: `m-0 ${MONO} text-[clamp(1.6rem,2.4vw,1.9rem)] font-normal tracking-[-0.03em] leading-[1.2] text-[var(--rd-text)]`,
  pageTitle:
    "m-0 text-[clamp(1.75rem,3.2vw,2.375rem)] font-medium tracking-[-0.025em] leading-[1.15] text-[var(--rd-text)] text-balance",
  secTitle:
    "m-0 text-[1.125rem] font-medium tracking-[-0.01em] leading-[1.35] text-[var(--rd-text)]",
  lead: "mt-3 mb-0 max-w-[60ch] text-[1.0625rem] leading-[1.6] text-[var(--rd-text-2)] text-pretty",
  leadBare: "text-[1.0625rem] leading-[1.6] text-[var(--rd-text-2)]",
  story:
    "grid max-w-[62ch] gap-4 text-[1.0625rem] leading-[1.65] text-[var(--rd-text)]",
  link: "inline-flex items-center gap-1 text-[0.875rem] text-[var(--rd-text-2)] no-underline hover:text-[var(--rd-text)]",
  btnPrimary: `${BTN} bg-[var(--rd-text)] text-[var(--rd-bg)] hover:bg-[var(--rd-accent)]`,
  btnGhost: `${BTN} border border-[var(--rd-border-2)] text-[var(--rd-text)] hover:border-[var(--rd-text)]`,
  ulink:
    "text-[var(--rd-text)] underline decoration-[var(--rd-text-4)] underline-offset-4 hover:decoration-[var(--rd-accent)]",
  label: `inline-flex items-center border border-[var(--rd-border)] px-1.5 py-0.5 ${MONO} text-[0.75rem] text-[var(--rd-text-2)]`,
  secHead: "mb-4 flex flex-wrap items-end justify-between gap-3",
  eyebrow: `m-0 mb-2 ${MONO} text-[0.75rem] tracking-[0.04em] text-[var(--rd-text-3)] uppercase`,
  card: "border border-[var(--rd-border)] bg-[var(--rd-surface)]",
  time: `${MONO} text-[0.8125rem] text-[var(--rd-text-3)]`,
  close:
    "border-t border-[var(--rd-line)] px-[var(--rd-pad)] py-[clamp(3.5rem,8vw,6rem)] text-center",
  closeTitle:
    "mx-auto m-0 max-w-[24ch] text-[clamp(1.5rem,2.6vw,2rem)] font-medium tracking-[-0.02em] leading-[1.2] text-[var(--rd-text)] text-balance",
  closeActions: "mt-7 flex flex-wrap items-center justify-center gap-3",
  pageHead: "pt-[clamp(2.5rem,6vw,4.5rem)] mb-10 border-b border-[var(--rd-line)] pb-8",
  mono: `${MONO} text-[0.8125rem] text-[var(--rd-text-3)]`,
  heroMeta: `mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-1 ${MONO} text-[0.8125rem] text-[var(--rd-text-3)]`,
  section: "mt-[clamp(3.5rem,7vw,5.5rem)]",
  row: "group grid items-center gap-x-4 border-b border-[var(--rd-line)] py-3.5 text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-ring)]",
  rowLead: `${MONO} text-[0.8125rem] whitespace-nowrap tabular-nums text-[var(--rd-text-3)]`,
  rowTitle:
    "text-[1.0625rem] leading-[1.4] tracking-[-0.005em] text-[var(--rd-text)] transition-colors group-hover:text-[var(--rd-accent-ink)]",
  rowDesc: "text-[0.9375rem] leading-[1.5] text-[var(--rd-text-2)]",
  rowMeta: `whitespace-nowrap ${MONO} text-[0.8125rem] text-[var(--rd-text-3)]`,
} as const;
