/* Picks a picture for a page, a post or a project from its slug.
   The same slug gives the same picture for ever, so a published edition below is frozen: never edit, reorder or remove an
   entry. To let new variants or palettes into the picks, add an edition and pass its number for new posts only. */
import { mix } from "./core.js"
import { PATTERNS } from "./engine.js"
import { SUBJECTS, subjectOf } from "./meaning.js"

const CELLS = ["tissue", "leaf", "stem", "fibre", "culture", "onion", "neuron", "diatom"]
const DIAL = [
  "compass",
  "astrolabe",
  "gauge",
  "orrery",
  "sundial",
  "tide",
  "clockwork",
  "sliderule",
  "starchart",
]
const GRAIN = ["wave", "eclipse", "dunes", "curtain", "strata", "bloom", "smoke", "beams", "petal"]
const COLLAGE = ["bench", "loom", "weather", "garden", "facade", "harbour", "circuit", "library"]

const family = (pattern, variants, palettes) => ({ pattern, variants, palettes })
const four = (cells, dial, grain, collage) => [
  family("cells", [...CELLS, "comb", "pollen"], cells),
  family("dial", [...DIAL, "recorder", "selector"], dial),
  family("grain", [...GRAIN, "doorway", "fold"], grain),
  family("collage", [...COLLAGE, "railway", "music"], collage),
]
/* printed plates: the slug's own words pick the subject, else its hash */
const plates = (palettes) => [family("plate", SUBJECTS, palettes)]
const GLOW = ["Amber", "Copper", "Indigo", "Teal", "Plum"]

const EDITIONS = {
  anyrouter: {
    1: four(GLOW, GLOW, GLOW, GLOW),
    2: plates(["Butter", "Sage", "Sky", "Clay", "Lilac", "Fern"]),
  },
  duyet: {
    /* the picks of the first duyet.net preview */
    1: [
      family("cells", CELLS, ["Madder", "Kelp", "Iodine", "Ink"]),
      family("dial", DIAL, ["Straw", "Rust", "Slate", "Night"]),
      family("grain", GRAIN, ["Ember", "Tide", "Fern", "Dusk", "Coal", "Lagoon"]),
      family("collage", COLLAGE, ["Quarry", "Harbour", "Orchard", "Graphite"]),
    ],
    2: four(
      ["Madder", "Kelp", "Iodine", "Ink"],
      ["Straw", "Rust", "Slate"],
      ["Ember", "Tide", "Fern", "Dusk", "Coal", "Lagoon"],
      ["Quarry", "Harbour", "Orchard"],
    ),
    3: plates(["Kraft", "Stone", "Cyanotype", "Lichen", "Madder rose", "Slate blue"]),
  },
}
/* what a call without an edition gets; frozen like the editions themselves */
const FIRST = { anyrouter: 1, duyet: 2 }
/* what something new should pass. It moves when an edition is added, so keep the number beside what you publish */
export const LATEST = Object.freeze({ anyrouter: 2, duyet: 3 })

/* FNV-1a, then a final mix so that slugs that differ by one letter land far apart */
export function hashOf(text) {
  let h = 0x811c9dc5
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 0x01000193)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}

export function coverFor(slug, { site = "anyrouter", edition = FIRST[site] } = {}) {
  const families = EDITIONS[site]?.[edition]
  if (!families) throw new Error(`No edition ${edition} for site "${site}"`)
  const pick = (list, salt) => list[hashOf(salt + slug) % list.length]
  const { pattern, variants, palettes } = pick(families, "family:")
  return {
    pattern,
    variant: (pattern === "plate" && subjectOf(slug)) || pick(variants, "variant:"),
    palette: pick(palettes, "palette:"),
    seed: hashOf(slug) % 100000,
  }
}

/* What a layout needs beside the picture: the plain colour to show until it is drawn, and a paper and ink for type */
export function coloursOf({ pattern, palette }) {
  const p = typeof palette === "object" ? palette : PATTERNS[pattern].palettes[palette]
  if (pattern === "plate") return { plain: p.tint, paper: p.paper, ink: p.ink }
  if (pattern === "cells") return { plain: p.tissue[2], paper: p.wall, ink: p.tissue[0] }
  if (pattern === "dial") return { plain: p.right, paper: p.left, ink: p.ink }
  if (pattern === "grain")
    return { plain: p.colors[1], paper: p.back, ink: mix(p.colors[0], "#120c08", 0.62) }
  if (pattern === "collage") return { plain: p.flat[1], paper: p.graph, ink: p.ink }
  return { plain: p.flats?.[0] ?? p.paper, paper: p.paper, ink: p.ink }
}
