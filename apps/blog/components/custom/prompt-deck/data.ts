const BORIS = "Boris Cherny, creator of Claude Code";
const POTETO = "Lauren Tan (poteto), author of pstack";
const PSTACK = "https://github.com/cursor/plugins/tree/main/pstack/skills";

export interface Card {
  tab: string;
  title: string;
  by: string;
  /** How the prompt relates to the post it came from. */
  from: string;
  source: string;
  prompts: string[];
  note?: string;
  links?: { label: string; href: string }[];
}

export const CARDS: Card[] = [
  {
    tab: "Faster CI",
    title: "Make CI faster, if you keep CI",
    by: BORIS,
    from: "his words",
    source: "https://x.com/bcherny/status/2135821801209184764",
    prompts: [
      "optimize 90th percentile ci time to be <5 mins, and keep tuning it weekly",
    ],
  },
  {
    tab: "Flaky tests",
    title: "Fix flaky tests from CI history",
    by: BORIS,
    from: "reworded from his post",
    source: "https://x.com/bcherny/status/2135821793848156191",
    prompts: [
      "Use the CI history to find every flaky test, fix the root causes, and do it again every week.",
    ],
  },
  {
    tab: "Repeat mistakes",
    title: "Scan history for repeated mistakes",
    by: POTETO,
    from: "shortened from their post",
    source: "https://x.com/poteto/status/2111133080526495985",
    prompts: [
      "/pstack:recall how I steer agents in my past sessions",
      "/pstack:correct look at past commits and plan how to stop the common mistakes. Only plan, don't edit yet.",
    ],
    note: "Send these as two messages, one command each.",
    links: [
      { label: "recall", href: `${PSTACK}/recall` },
      { label: "correct", href: `${PSTACK}/correct` },
    ],
  },
  {
    tab: "Comments",
    title: "Remove code comments",
    by: POTETO,
    from: "the command from their post",
    source: "https://x.com/poteto/status/2110149626133438732",
    prompts: ["/pstack:no-comments"],
    note: "By default it only checks your current diff, so name the folders if you want more.",
    links: [{ label: "no-comments", href: `${PSTACK}/no-comments` }],
  },
  {
    tab: "Agent docs",
    title: "Cut down CLAUDE.md and AGENTS.md",
    by: POTETO,
    from: "shortened from their post",
    source: "https://x.com/poteto/status/2128595523787431957",
    prompts: [
      "Audit every agent doc in this repo. Delete what only repeats the code. Turn what can be checked into lints or tests. Keep the rest only if a test shows it helps.",
    ],
    note: "The full prompt also asks for a blind test.",
  },
  {
    tab: "Add a rule",
    title: "Keep CLAUDE.md honest, after a correction",
    by: BORIS,
    from: "reworded from his post",
    source: "https://x.com/bcherny/status/2017742747067945390",
    prompts: ["Add a rule to CLAUDE.md so you don't repeat this mistake."],
    note: "He also suggests deleting your CLAUDE.md, skills and hooks every six months, to see what the model still needs.",
    links: [
      {
        label: "the talk",
        href: "https://www.youtube.com/watch?v=qyPCVqFUyDo",
      },
    ],
  },
  {
    tab: "Proof",
    title: "Ask for proof, on a feature branch",
    by: BORIS,
    from: "reworded from his post",
    source: "https://x.com/bcherny/status/2017742752566632544",
    prompts: ["Prove this works. Compare how main and this branch behave."],
  },
];
