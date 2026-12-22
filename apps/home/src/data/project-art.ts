import type { ArtSpec } from "@duyet/components/art/arts";

export interface ProjectArt {
  /** File in /logos. Repos without a logo use the one of the tool they serve. */
  logo: string;
  /** Color of the square behind a logo that is not a tile itself. */
  plate?: string;
  /** Drawn in the colors and the shapes of the project's own site. */
  art: ArtSpec;
}

type Colors<Key extends string> = Extract<
  Exclude<ArtSpec["palette"], string>,
  Record<Key, unknown>
>;

const grain = (
  variant: string,
  seed: number,
  colors: [string, string, string],
  back: string
): ArtSpec => ({
  pattern: "grain",
  variant,
  seed,
  palette: { colors, back },
  base: colors[1],
  centered: true,
});

const dial = (
  variant: string,
  seed: number,
  palette: Colors<"face">
): ArtSpec => ({
  pattern: "dial",
  variant,
  seed,
  palette,
  base: palette.right,
  centered: true,
});

const cells = (
  variant: string,
  seed: number,
  palette: Colors<"tissue">
): ArtSpec => ({
  pattern: "cells",
  variant,
  seed,
  palette,
  base: palette.tissue[2],
});

const collage = (
  variant: string,
  seed: number,
  palette: Colors<"flat">
): ArtSpec => ({
  pattern: "collage",
  variant,
  seed,
  palette,
  base: palette.flat[0],
});

const DUYET = "duyet.svg";

export const PROJECT_ART: Record<string, ProjectArt> = {
  // The orange gradient that opens anyrouter.dev, round the white mark.
  AnyRouter: {
    logo: "anyrouter.svg",
    art: grain("eclipse", 693, ["#b8492a", "#c65a2f", "#e9a65a"], "#fdf3ec"),
  },
  // A newspaper in the yellow, black and white of the site.
  "AI;DR": {
    logo: "aidr.svg",
    art: collage("library", 4, {
      flat: ["#f1efe9", "#1c1917", "#d8d4ca", "#f5c518", "#fbf9f3"],
      dark: "#1c1917",
      graph: "#f3ecd2",
      stone: "#e4e0d6",
      shell: "#ffffff",
      ink: "#1c1917",
      accent: "#f5c518",
    }),
  },
  // The bot's head inside its colored loops, on the same pale blue.
  Templatebot: {
    logo: "templatebot.svg",
    art: dial("armillary", 5, {
      left: "#eef3f7",
      right: "#dbe6ee",
      ink: "#0a0a0a",
      face: "#ffffff",
      accent: "#8b6fe0",
      hoops: ["#8b6fe0", "#4f8bea", "#5cb85c", "#d9a520", "#c98be0"],
    }),
  },
  // The orange bars of the logo and the hero, as folds of light.
  "ClickHouse Monitoring": {
    logo: "chmonitor.svg",
    plate: "#ffffff",
    art: grain("curtain", 8, ["#c2410c", "#f97316", "#fdba74"], "#fff7ed"),
  },
  // White boxes and small blue labels.
  ShareHTML: {
    logo: "sharehtml.svg",
    art: collage("bench", 6, {
      flat: ["#f4f5f7", "#2563eb", "#e3e8f0", "#ffffff", "#c7d6f5"],
      dark: "#222222",
      graph: "#f4f5f7",
      stone: "#e8eaee",
      shell: "#ffffff",
      ink: "#222222",
      accent: "#2563eb",
    }),
  },
  "AI Agents": {
    logo: DUYET,
    art: grain("smoke", 3, ["#1a1a1a", "#7a7a7a", "#d0d0d0"], "#fafafa"),
  },
  // A terminal at night: navy black, green and the colors of its code.
  "Agent State": {
    logo: "agentstate.svg",
    art: collage("circuit", 3, {
      flat: ["#101826", "#16212f", "#0b111b", "#1d3b2c", "#1b2540"],
      dark: "#070b12",
      graph: "#131c29",
      stone: "#1c2836",
      shell: "#d7dee8",
      ink: "#8fb8a0",
      accent: "#4ade80",
    }),
  },
  Aesthetic: {
    logo: DUYET,
    art: collage("loom", 6, {
      flat: ["#a8492a", "#efe2c8", "#3f6f8f", "#e0a03c", "#7d9a6a"],
      dark: "#2a211a",
      graph: "#efe2c8",
      stone: "#ddd0b8",
      shell: "#fbf5e8",
      ink: "#2a211a",
      accent: "#a8492a",
    }),
  },
  // Notes that link to each other.
  "Knowledge Base": {
    logo: DUYET,
    art: cells("neuron", 11, {
      tissue: ["#16302b", "#25544a", "#3f8071", "#86b8a8", "#cfe5dc"],
      wall: "#e6f2ec",
      stain: "#0f231f",
      spot: "#e8a13c",
    }),
  },
  // Black and white, like X.
  "X Algo": {
    logo: DUYET,
    art: dial("gauge", 9, {
      left: "#f2f2f2",
      right: "#c4c4c4",
      ink: "#0a0a0a",
      face: "#ffffff",
      accent: "#1d9bf0",
    }),
  },
  Insights: {
    logo: DUYET,
    art: grain("dunes", 8, ["#1f4f6f", "#4f8aa8", "#e8b46a"], "#f4ede0"),
  },
  "AI Percentage": {
    logo: DUYET,
    art: dial("tide", 9, {
      left: "#e9f1ea",
      right: "#a5c6ae",
      ink: "#1d3a2a",
      face: "#f6faf6",
      accent: "#d97757",
    }),
  },
  // Dark, with the lights of the machines, like the site.
  Homelab: {
    logo: DUYET,
    art: collage("circuit", 12, {
      flat: ["#17181b", "#22252b", "#0c0d0f", "#2c333d", "#1b2a33"],
      dark: "#08090a",
      graph: "#1a1c20",
      stone: "#262a30",
      shell: "#dfe3e8",
      ink: "#9fb3c4",
      accent: "#f0a93c",
    }),
  },
  "MCP Tools": {
    logo: "modelcontextprotocol.svg",
    plate: "#f6f0dc",
    art: collage("facade", 5, {
      flat: ["#8fa9cf", "#cdbdd6", "#c4dfe8", "#f1e9cd", "#4a4f8a"],
      dark: "#3f4378",
      graph: "#f1e9cd",
      stone: "#e4e2ea",
      shell: "#fbf9f2",
      ink: "#2f3261",
      accent: "#cdbdd6",
    }),
  },
  "Claude Codex Plugins": {
    logo: "claude-plugins.svg",
    art: collage("garden", 7, {
      flat: ["#b6e0c5", "#dfe8d8", "#8fc4a3", "#d9e59a", "#f3f5ee"],
      dark: "#2f5a45",
      graph: "#eef2e6",
      stone: "#e3e9dc",
      shell: "#fbfcf8",
      ink: "#2f5a45",
      accent: "#c9d86a",
    }),
  },
  // Cream paper, navy and gold: the site's own stamp.
  Stamps: {
    logo: "stamps.webp",
    art: collage("harbour", 5, {
      flat: ["#2f5570", "#f3e7cc", "#d9a83c", "#7fa3ad", "#e9d9b4"],
      dark: "#1d2f3f",
      graph: "#f3e7cc",
      stone: "#e6dcc4",
      shell: "#fbf4e2",
      ink: "#1d2f3f",
      accent: "#d9a83c",
    }),
  },
  PageView: {
    logo: "claude-plugins.svg",
    art: dial("gauge", 4, {
      left: "#f4efe3",
      right: "#d8cdb4",
      ink: "#2b2720",
      face: "#fbf8ef",
      accent: "#b4532a",
    }),
  },
  // Its cards are peach on white.
  "LLM Timeline": {
    logo: DUYET,
    art: grain("strata", 5, ["#b4532a", "#e59a6c", "#f6d9bd"], "#fffaf4"),
  },
  "Rust Tieng Viet": {
    logo: "rust.svg",
    plate: "#fdf3ec",
    art: dial("clockwork", 6, {
      left: "#f7e3d8",
      right: "#e58b6b",
      ink: "#3a1a10",
      face: "#fdf3ec",
      accent: "#c14a24",
    }),
  },
  "Duyet Serif": {
    logo: DUYET,
    art: dial("sundial", 7, {
      left: "#f7f4ea",
      right: "#e2dac4",
      ink: "#1a1814",
      face: "#fbf8ee",
      accent: "#8c2f22",
    }),
  },
  "LLM over DNS": {
    logo: "cloudflare.svg",
    plate: "#ffffff",
    art: grain("wave", 5, ["#c2410c", "#f38020", "#fbad41"], "#fff4e3"),
  },
  CCR: {
    logo: "openrouter.svg",
    plate: "#ffffff",
    art: dial("sliderule", 4, {
      left: "#eef1f6",
      right: "#b4c0d3",
      ink: "#1e293b",
      face: "#f8fafc",
      accent: "#d97757",
    }),
  },
  // Orange running into blue, as in its cover.
  "Codex & Claude Plugins": {
    logo: "claude-plugins.svg",
    art: grain("bloom", 6, ["#c8482a", "#e8a27c", "#7fa9bf"], "#f6ead9"),
  },
  "duyet MCP Server": {
    logo: "modelcontextprotocol.svg",
    plate: "#ffffff",
    art: cells("neuron", 4, {
      tissue: ["#1b1d3a", "#2f3261", "#4a4f8a", "#8088c4", "#c3c8ea"],
      wall: "#e2e5f7",
      stain: "#1b1d3a",
      spot: "#f1c98a",
    }),
  },
  "ClickHouse UDFs (Rust)": {
    logo: "clickhouse.svg",
    plate: "#151515",
    art: dial("clockwork", 3, {
      left: "#fff9d6",
      right: "#ffd500",
      ink: "#151515",
      face: "#fffdf0",
      accent: "#c14a24",
    }),
  },
  // A compass rose behind the ship's wheel.
  "Helm Charts": {
    logo: "helm.svg",
    plate: "#ffffff",
    art: dial("compass", 5, {
      left: "#e8ecfb",
      right: "#9fb0ea",
      ink: "#0f1689",
      face: "#f7f8fe",
      accent: "#277a9f",
    }),
  },
  "ccusage → ClickHouse": {
    logo: "clickhouse.svg",
    plate: "#151515",
    art: grain("strata", 9, ["#151515", "#8a7200", "#ffd500"], "#fff9d6"),
  },
  Clauduck: {
    logo: "duckdb.svg",
    plate: "#151515",
    art: cells("culture", 6, {
      tissue: ["#7a6400", "#c9a800", "#f0d200", "#fff100", "#fff9a8"],
      wall: "#fffbd0",
      stain: "#5e4b00",
      spot: "#d97757",
    }),
  },
  "Git Insights (Rust)": {
    logo: "git.svg",
    plate: "#ffffff",
    art: cells("neuron", 8, {
      tissue: ["#4a140b", "#8c2a17", "#c93f22", "#f05033", "#f8b09f"],
      wall: "#fbd5cb",
      stain: "#3a1008",
      spot: "#ffe08a",
    }),
  },
  "Glossary API (Rust)": {
    logo: "glossary.webp",
    plate: "#ffffff",
    art: collage("library", 7, {
      flat: ["#a8442a", "#efe2cf", "#d08a5c", "#5a3a2a", "#c9b79c"],
      dark: "#2a1a14",
      graph: "#efe2cf",
      stone: "#ddd0bd",
      shell: "#fbf4e8",
      ink: "#2a1a14",
      accent: "#a8442a",
    }),
  },
  "LLM Daily": {
    logo: DUYET,
    art: collage("weather", 5, {
      flat: ["#8fb3d1", "#f2ead6", "#d9e4ec", "#e8a13c", "#5f86a8"],
      dark: "#1c2f42",
      graph: "#f2ead6",
      stone: "#dfe3e4",
      shell: "#fbfaf5",
      ink: "#1c2f42",
      accent: "#e8a13c",
    }),
  },
  "Bruteforce Database": {
    logo: DUYET,
    art: grain("beams", 4, ["#0d1f17", "#1f5a3f", "#6fbf8f"], "#dff2e4"),
  },
  PriceTrack: {
    logo: "pricetrack.webp",
    art: dial("tide", 6, {
      left: "#fff0e2",
      right: "#ffc79c",
      ink: "#5a230d",
      face: "#fff8f0",
      accent: "#a83f14",
    }),
  },
  // The red and yellow of the flag.
  "Vietnamese Namedb": {
    logo: DUYET,
    art: cells("stem", 5, {
      tissue: ["#7a0f12", "#b3161a", "#da251d", "#f0673f", "#ffd84d"],
      wall: "#ffe9a0",
      stain: "#5a0a0c",
      spot: "#ffff00",
    }),
  },
  // Points in space.
  Skill2Vec: {
    logo: DUYET,
    art: dial("starchart", 5, {
      left: "#1b2238",
      right: "#2c3860",
      ink: "#e6e9f5",
      face: "#242d4b",
      accent: "#e8a13c",
    }),
  },
  "Skill2Vec Dataset": {
    logo: DUYET,
    art: cells("diatom", 6, {
      tissue: ["#151b30", "#2c3860", "#46568f", "#7f8fc6", "#c2cbea"],
      wall: "#dde3f5",
      stain: "#1b2238",
      spot: "#e8a13c",
    }),
  },
  Gaxy: {
    logo: "googleanalytics.svg",
    plate: "#ffffff",
    art: grain("petal", 6, ["#b85c00", "#e37400", "#f9ab00"], "#fff6e0"),
  },
  "Athena RS": {
    logo: "rust.svg",
    plate: "#f3eefc",
    art: dial("orrery", 6, {
      left: "#ece5fa",
      right: "#b79ce8",
      ink: "#2b1758",
      face: "#f6f2fd",
      accent: "#8c4fff",
    }),
  },
  "Coding Agent Insights": {
    logo: DUYET,
    art: dial("astrolabe", 5, {
      left: "#f6ece5",
      right: "#dea98f",
      ink: "#33190f",
      face: "#fbf5f0",
      accent: "#d97757",
    }),
  },
  // Black and white, like its logo.
  "npx skills add duyet/build-agent": {
    logo: "build-agent.svg",
    art: collage("circuit", 8, {
      flat: ["#ececec", "#0a0a0a", "#cfcfcf", "#ffffff", "#8a8a8a"],
      dark: "#0a0a0a",
      graph: "#f4f4f4",
      stone: "#dedede",
      shell: "#ffffff",
      ink: "#0a0a0a",
      accent: "#6b6b6b",
    }),
  },
  OMA: {
    logo: "oma.svg",
    plate: "#fffaf3",
    art: cells("tissue", 6, {
      tissue: ["#4a2408", "#7d3f0e", "#b4500b", "#d98a3d", "#f3cd97"],
      wall: "#f8dcb4",
      stain: "#3a1a06",
      spot: "#fff1d6",
    }),
  },
  // Near black with lime numbers; the rings add up tokens.
  Summa: {
    logo: "summa.svg",
    art: dial("sliderule", 7, {
      left: "#0c0c0b",
      right: "#1a1b14",
      ink: "#c8e07a",
      face: "#141510",
      accent: "#c8e07a",
    }),
  },
};
