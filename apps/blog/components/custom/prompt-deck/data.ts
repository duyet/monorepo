const PSTACK = "https://github.com/cursor/plugins/tree/main/pstack/skills";

export interface Card {
  tab: string;
  title: string;
  /** What the prompt does and when to use it. */
  about: string;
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
    about:
      "poteto-mode is a style skill from pstack: short answers, deliberate subagents, simple code and verified work. You give it the whole job, and it picks which skills and steps the job needs.",
    prompts: [
      "/poteto-mode hunt for model releases from the last 24h, add them to the catalog, deploy, test, and write the announcement post.",
      "/poteto-mode delete half the codebase without breaking anything, turn every bug we've ever fixed into a property test.",
    ],
    note: "I use poteto-mode for most things.",
    links: [{ label: "poteto-mode", href: `${PSTACK}/poteto-mode` }],
  },
  {
    tab: "Ban and delete code comments",
    title: "Ban and delete code comments",
    about:
      "The next agent reads a comment as fact, even when the code has moved on. no-comments sends a separate reviewer over the diff, then fixes what it accepts. Where a comment guards a real rule, it offers to move the rule into code.",
    source: "https://x.com/poteto/status/2110149626133438732",
    prompts: [
      "/pstack:no-comments",
      "create a project agent that uses /poteto-mode to spawn a /swarm to use /no-comments and identify useless code comments we can prune in my repo. come back with a high level plan of which of these workarounds would be best solved by refactoring and which we can straight up delete",
    ],
    note: "I ban and delete most code comments, if not all. no-comments only checks your current diff by default, so name the folders if you want more.",
    links: [{ label: "no-comments", href: `${PSTACK}/no-comments` }],
  },
  {
    tab: "Skills",
    title: "Turn repeating jobs into skills",
    about:
      "Your session history shows what you keep asking for. A skill saves those steps once, so the agent follows them without being told again. The weekly review removes the ones you no longer use.",
    prompts: [
      "Based on the history of the last 100 sessions, turn repeating jobs into local skills. Keep reviewing them and clean them up every week.",
    ],
    links: [
      {
        label: "Skills in Claude Code (docs)",
        href: "https://code.claude.com/docs/en/skills",
      },
    ],
  },
  {
    tab: "Audit and make CI faster",
    title: "Audit and make CI faster",
    about:
      "Agents wait for CI on every change, so a slow pipeline limits how much they can ship. Give a number to hit, and the agent measures past runs, fixes the slowest step, then checks again.",
    source: "https://x.com/bcherny/status/2135821801209184764",
    prompts: [
      "optimize 90th percentile ci time to be <5 mins, and keep tuning it weekly",
      "Scan the last 100 CI runs, find which step is the bottleneck, and optimize it. Keep tracking it to make it better.",
    ],
  },
  {
    tab: "Flaky tests",
    title: "Fix flaky tests from CI history",
    about:
      'A test that fails at random makes agents retry, or "fix" code that was fine. CI history already shows which tests pass and fail on the same code, so the agent can find them without you.',
    source: "https://x.com/bcherny/status/2135821793848156191",
    prompts: [
      "Use the CI history to find every flaky test, fix the root causes, and do it again every week.",
    ],
  },
  {
    tab: "Stop repeated mistakes",
    title: "Stop repeated mistakes",
    about:
      "recall rebuilds what you have been working on from your past chats. correct finds mistakes that happened at least twice and blocks each one in the strongest way it can: structure first, then types, lint and tests, with docs last.",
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
    tab: "Cut down AGENTS.md",
    title: "Cut down CLAUDE.md and AGENTS.md",
    about:
      "Every line in these files costs context in every session, and nothing checks that the agent obeys it. A lint or a test fails loudly instead. Whatever text is left has to prove it changes what the agent does.",
    source: "https://x.com/poteto/status/2128595523787431957",
    prompts: [
      "Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.",
    ],
  },
  {
    tab: "Deleting your CLAUDE.md",
    title: "Remove unnecessary instructions",
    about:
      "Old instructions pile up, and a newer model may not need them. This sorts your hard rules into ones a machine can enforce and ones that need judgment, before you delete anything.",
    prompts: [
      "I want to enforce my hard rules. Go through my CLAUDE.md files, rules, skills and subagents, and list every hard rule, like the lines that say never, always, must or don't.\nFor each one, tell me if it could be a deny rule, a hook or a CI check, or if it needs judgment and should stay. If it only counts for one skill or subagent, say so, because a deny rule counts all the time. Keep one plain sentence in CLAUDE.md too, because auto mode and Project threads read it. Just give me the list for now.",
    ],
    note: "Boris suggests deleting your CLAUDE.md, skills and hooks every six months to see what the model still needs, then adding back your rules.",
    links: [
      {
        label: "The talk (YouTube)",
        href: "https://www.youtube.com/watch?v=qyPCVqFUyDo",
      },
      {
        label: "Rethinking Claude Code best practices (claude.dev)",
        href: "https://claude.dev/blog/rethinking-claude-code-best-practices/",
      },
    ],
  },
  {
    tab: "Challenge Claude",
    title: "Challenge Claude",
    about:
      "Turn the review around. Claude questions you before the change ships, or has to show the behaviour working instead of saying that it does.",
    source: "https://x.com/bcherny/status/2017742752566632544",
    prompts: [
      "Grill me on these changes and don't make a PR until I pass your test.",
      "Prove to me this works.",
    ],
    note: "For the second one, have it compare how main and your branch behave.",
  },
  {
    tab: "Recurring chores",
    title: "Automate recurring chores",
    about:
      "Some chores never end: tests break, docs go out of date, and there is always more dead code to remove. If you have asked for the same chore twice, set it up as a weekly task in the cloud, so it runs while your laptop is closed.",
    prompts: [
      "Go through our recent CI runs and pick the flakiest test that doesn't have an open pull request yet. Fix its root cause. Then open a draft pull request showing that it failed before, and passes 20 times in a row now. If you can't find one, or can't reproduce it, skip the pull request and tell me what you checked.",
    ],
    links: [
      {
        label: "Scheduled tasks in Claude Code (docs)",
        href: "https://code.claude.com/docs/en/routines",
      },
    ],
  },
];
