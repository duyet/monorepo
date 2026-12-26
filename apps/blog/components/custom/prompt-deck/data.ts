const PSTACK = "https://github.com/cursor/plugins/tree/main/pstack/skills";

export interface Card {
  tab: string;
  title: string;
  /** The post a borrowed prompt comes from. My own have none. */
  source?: string;
  prompts: string[];
  note?: string;
  links?: { label: string; href: string }[];
}

export const CARDS: Card[] = [
  {
    tab: "pstack",
    title: "Let /poteto-mode pick the route",
    prompts: [
      "/poteto-mode hunt for model releases from the last 24h, add them to the catalog, deploy, test, and write the announcement post.",
      "/poteto-mode delete half the codebase without breaking anything, turn every bug we've ever fixed into a property test.",
    ],
    note: "I use poteto-mode for most things.",
    links: [{ label: "poteto-mode", href: `${PSTACK}/poteto-mode` }],
  },
  {
    tab: "Testing",
    title: "Test only what matters",
    prompts: [
      "UI changes don't need complex tests. Only run tests for API and core changes. Note this rule for each project, and remove UI tests which are not useful.",
    ],
  },
  {
    tab: "Loop",
    title: "Plan, then keep looping",
    prompts: [
      "Plan first, then start subagents to implement it all. Keep looping: build, upload to TestFlight and auto fix, wait for feedback, pull it, fix it.",
    ],
  },
  {
    tab: "Skills",
    title: "Turn repeating jobs into skills",
    prompts: [
      "Based on the history of the last 100 sessions, turn repeating jobs into local skills. Keep reviewing them and clean them up every week.",
    ],
  },
  {
    tab: "Faster CI",
    title: "Make CI faster, if you keep CI",
    source: "https://x.com/bcherny/status/2135821801209184764",
    prompts: [
      "optimize 90th percentile ci time to be <5 mins, and keep tuning it weekly",
      "Scan the last 100 CI runs, find which step is the bottleneck, and optimize it. Keep tracking it to make it better.",
    ],
    note: "The second one is my own version.",
  },
  {
    tab: "Flaky tests",
    title: "Fix flaky tests from CI history",
    source: "https://x.com/bcherny/status/2135821793848156191",
    prompts: [
      "Use the CI history to find every flaky test, fix the root causes, and do it again every week.",
    ],
  },
  {
    tab: "Repeat mistakes",
    title: "Scan history for repeated mistakes",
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
    source: "https://x.com/poteto/status/2110149626133438732",
    prompts: ["/pstack:no-comments"],
    note: "By default it only checks your current diff, so name the folders if you want more.",
    links: [{ label: "no-comments", href: `${PSTACK}/no-comments` }],
  },
  {
    tab: "Agent docs",
    title: "Cut down CLAUDE.md and AGENTS.md",
    source: "https://x.com/poteto/status/2128595523787431957",
    prompts: [
      "Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.",
    ],
  },
  {
    tab: "Add a rule",
    title: "Keep CLAUDE.md honest, after a correction",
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
    tab: "Challenge",
    title: "Challenge Claude",
    source: "https://x.com/bcherny/status/2017742752566632544",
    prompts: [
      "Grill me on these changes and don't make a PR until I pass your test.",
      "Prove to me this works.",
    ],
    note: "For the second one, have it compare how main and your branch behave.",
  },
];
