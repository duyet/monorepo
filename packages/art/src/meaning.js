/* What each plate stands for, and which plate a subject gets. The caption is the hidden meaning in one line; `counts` says
   what a fact changes in the drawing. A fact that is not known leaves the drawing its own number. */
export const MEANING = {
  compass: {
    caption: "Many bearings, one needle: a route is chosen, not guessed.",
    counts: "marked bearings = choices on offer",
  },
  columns: {
    caption: "Every provider is a column, and they hold up one roof.",
    counts: "columns = providers",
  },
  arch: {
    caption: "Many stones lean on one keystone, and it holds them all.",
    counts: "stones, always odd",
  },
  shell: {
    caption: "It keeps every room it has lived in: a context window, with one thread through it.",
    counts: "rooms = 6 at 32K of context, two more each time it doubles",
  },
  leaf: {
    caption: "One stem feeds every cell: one key, every model.",
    counts: "pairs of veins",
  },
  delta: {
    caption: "One river, many mouths: a request finds its way to the sea.",
    counts: "mouths = kinds of input",
  },
  orrery: {
    caption: "Bodies of every size keep to one centre: models round one endpoint.",
    counts: "bodies",
  },
  astrolabe: {
    caption: "One plate reads the whole sky: everything has a place you can measure.",
    counts: "stars on the net",
  },
  junction: {
    caption: "The straight track is shut, so the points send the train round: failover.",
    counts: "tracks",
  },
  switchboard: {
    caption: "Any line can be put through to any other, by one operator.",
    counts: "cords = steps to run",
  },
  knot: {
    caption: "It looks like many cords. Follow it: it is one.",
    counts: "crossings, always odd",
  },
  contour: {
    caption: "The red path is worked out, not drawn: the cheapest way over these hills.",
    counts: "summits",
  },
  lens: {
    caption: "Any kind of input goes in, and one point comes out.",
    counts: "rays = kinds of input",
  },
  sky: {
    caption: "The weather changes by itself; the blocks hold still, as a gateway does.",
    counts: "blocks",
  },
  diptych: {
    caption: "Two materials under one edge: what goes in and what comes out.",
    counts: "the cut = input's part of the price, or the share a number states",
  },
  tesserae: {
    caption: "No stone is the picture. Together they are: tokens.",
    counts: "lit stones",
  },
  lock: {
    caption: "Only the right key lifts every pin to the line: bring your own.",
    counts: "pins",
  },
  moon: {
    caption: "One unbroken line draws all of it, and it comes round every month: credit.",
    counts: "phases below it",
  },
}
export const SUBJECTS = Object.keys(MEANING)

/* The first row with a word of the slug or title decides; a slug with none is picked by its hash.
   This list belongs to the editions that use it: once one is published, never edit it. */
export const WORDS = [
  ["byok key keys keychain password secret", "lock"],
  ["failover fallback retry outage uptime reroute migrate migration", "junction"],
  [
    "mcp tool tools plugin connect connector webhook integration bot assistant cli terminal",
    "switchboard",
  ],
  ["price pricing plan plans month monthly credit credits billing", "moon"],
  ["cheap cheaper cheapest cost costs save savings latency speed faster fastest", "contour"],
  ["context memory cache caching window", "shell"],
  ["embed embedding embeddings search rag benchmark leaderboard eval evals", "astrolabe"],
  ["provider providers upstream upstreams partner partners", "columns"],
  ["route router routing choose which compare", "compass"],
  ["agent agents fleet swarm team", "orrery"],
  ["models catalog library", "leaf"],
  ["build building built launch architecture platform", "arch"],
  ["stream streaming pipeline kafka data etl", "delta"],
  ["code token tokens tokenizer", "tesserae"],
  ["image images vision multimodal", "lens"],
]
const BY_WORD = new Map(
  WORDS.flatMap(([words, subject]) => words.split(" ").map((w) => [w, subject])),
)
const RANK = WORDS.map(([, subject]) => subject)

/* the subject that a slug or a title names, if any */
export function subjectOf(text) {
  const found = text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((w) => BY_WORD.get(w))
    .filter(Boolean)
  return found.sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b))[0]
}
