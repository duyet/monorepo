import { comb, culture, diatom, fibre, leaf, neuron, onion, pollen, stem, tissue } from "./cells.js"
import { collage } from "./collage.js"
import { clamp, floor, max, min, round } from "./core.js"
import {
  astrolabe,
  clockwork,
  compass,
  gauge,
  orrery,
  recorder,
  selector,
  sliderule,
  starchart,
  sundial,
  tide,
} from "./dial.js"
import { gradient } from "./grain.js"
import {
  ammonite,
  cascade,
  chladni,
  coral,
  epicycle,
  guilloche,
  harmonograph,
  herbarium,
  hyperbolic,
  lissajous,
  lorenz,
  magnet,
  penrose,
  ripples,
  seedhead,
  silk,
  starwork,
  tones,
  truchet,
  wind,
} from "./maths.js"
import { MEANING } from "./meaning.js"
import { GLOW, PAPERS } from "./palettes.js"
import { PLATES } from "./plates.js"
import { sheetOf } from "./press.js"

const glow = (family) =>
  Object.fromEntries(Object.entries(GLOW).map(([name, p]) => [name, p[family]]))

export const PATTERNS = {
  cells: {
    name: "Cell",
    still: 4,
    variants: {
      tissue: { name: "Tissue", make: tissue, note: "Drifting cells under a ragged stain." },
      leaf: {
        name: "Leaf skin",
        make: leaf,
        note: "Cells locked like a jigsaw, with pores that open and close.",
      },
      stem: {
        name: "Stem",
        make: stem,
        note: "A cut stem: a soft centre, then a ring of cells for each year.",
      },
      fibre: { name: "Muscle", make: fibre, note: "Long banded fibres that bend together." },
      culture: {
        name: "Culture",
        make: culture,
        note: "Loose round cells in a dish, some of them dividing.",
      },
      onion: {
        name: "Onion skin",
        make: onion,
        note: "Long cells laid like bricks, with grains streaming through them.",
      },
      neuron: {
        name: "Nerve",
        make: neuron,
        note: "Branching cells, with signals running down their arms.",
      },
      diatom: {
        name: "Diatoms",
        make: diatom,
        note: "Glass shells of tiny algae, each pierced in its own order.",
      },
      comb: {
        name: "Honeycomb",
        make: comb,
        note: "Wax wells: some empty, some full, some sealed.",
      },
      pollen: {
        name: "Pollen",
        make: pollen,
        note: "Grains with spikes, nets and furrows, turning in water.",
      },
    },
    palettes: {
      Madder: {
        tissue: ["#3b0b12", "#6b1420", "#9c2430", "#c8493f", "#e58a6c"],
        wall: "#e3a48f",
        stain: "#4a0a1c",
        spot: "#c9b23a",
      },
      Kelp: {
        tissue: ["#0d2420", "#16423a", "#2a6654", "#5c9276", "#a6c49a"],
        wall: "#c3d8b4",
        stain: "#0c2f38",
        spot: "#e07a3a",
      },
      Iodine: {
        tissue: ["#3a1c06", "#6d380c", "#a45d17", "#d0903a", "#ecc67c"],
        wall: "#f6e3b6",
        stain: "#5a2408",
        spot: "#3f6f8f",
      },
      Ink: {
        tissue: ["#0e1830", "#1c2f55", "#34517f", "#6282ab", "#a9bdd3"],
        wall: "#d3deea",
        stain: "#111c46",
        spot: "#e8a13c",
      },
      ...glow("cells"),
    },
  },
  dial: {
    name: "Dial",
    still: 9,
    variants: {
      compass: {
        name: "Compass",
        make: compass,
        note: "An engraved star. The numbers are HTTP status codes.",
      },
      astrolabe: {
        name: "Astrolabe",
        make: astrolabe,
        note: "Height and direction lines for one latitude, under a turning star net.",
      },
      gauge: { name: "Gauge", make: gauge, note: "A pressure gauge whose needle wanders." },
      orrery: { name: "Orrery", make: orrery, note: "Hatched planets, each at its own speed." },
      sundial: {
        name: "Sun dial",
        make: sundial,
        note: "Hour lines at their true angles, and a shadow that crosses them.",
      },
      tide: {
        name: "Tide chart",
        make: tide,
        note: "A month of high and low water, ringed by the moon's phases.",
      },
      clockwork: {
        name: "Clockwork",
        make: clockwork,
        note: "A train of wheels. The tooth counts set the speeds.",
      },
      sliderule: {
        name: "Slide rule",
        make: sliderule,
        note: "Two rings marked in logarithms. Turning one multiplies.",
      },
      starchart: {
        name: "Star chart",
        make: starchart,
        note: "An invented sky behind a window cut for one latitude.",
      },
      recorder: {
        name: "Chart recorder",
        make: recorder,
        note: "A day of three readings, drawn by a pen on a turning disc.",
      },
      selector: {
        name: "Selector",
        make: selector,
        note: "An old telephone exchange: cords join the lines and a wiper steps round.",
      },
    },
    palettes: {
      Straw: {
        left: "#f7f4ea",
        right: "#ecd488",
        ink: "#1a1814",
        face: "#fbf8ee",
        accent: "#c4522b",
      },
      Rust: {
        left: "#e9ddcb",
        right: "#cf6a3f",
        ink: "#221510",
        face: "#f4eadb",
        accent: "#2f4d6e",
      },
      Slate: {
        left: "#e4e6e2",
        right: "#8ba6c0",
        ink: "#141c26",
        face: "#f2f3ee",
        accent: "#d98032",
      },
      Night: {
        left: "#1d211f",
        right: "#30453c",
        ink: "#e9e2cf",
        face: "#26302b",
        accent: "#b5552c",
      },
      ...glow("dial"),
    },
  },
  grain: {
    name: "Grain",
    still: 9,
    variants: {
      wave: {
        name: "Wave",
        make: gradient("wave"),
        note: "One slow fold of colour that breaks up into paper.",
      },
      eclipse: {
        name: "Eclipse",
        make: gradient("eclipse"),
        note: "A dark disc, with light moving round its rim.",
      },
      dunes: { name: "Dunes", make: gradient("dunes"), note: "Ridges, each lit along its crest." },
      curtain: {
        name: "Curtain",
        make: gradient("curtain"),
        note: "Upright folds that open and close.",
      },
      strata: {
        name: "Strata",
        make: gradient("strata"),
        note: "Uneven layers, each with its own fade.",
      },
      bloom: {
        name: "Bloom",
        make: gradient("bloom"),
        note: "Soft pools of light and dark that drift past each other.",
      },
      smoke: {
        name: "Smoke",
        make: gradient("smoke"),
        note: "Noise bent by more noise, so it curls.",
      },
      beams: {
        name: "Beams",
        make: gradient("beams"),
        note: "Light falling in shafts from one point above.",
      },
      petal: {
        name: "Petals",
        make: gradient("petal"),
        note: "Rings of petals, each lit along its rim.",
      },
      doorway: {
        name: "Doorway",
        make: gradient("doorway"),
        note: "Arches one inside the next, each lit from its own side.",
      },
      fold: {
        name: "Fold",
        make: gradient("fold"),
        note: "A folded sheet opened out, with light on one side of every crease.",
      },
    },
    palettes: {
      Ember: { back: "#fdf3ec", colors: ["#b8492a", "#c65a2f", "#e9a65a"] },
      Tide: { back: "#eef3f6", colors: ["#1f4b6e", "#4c86ad", "#a9cbd8"] },
      Fern: { back: "#f3f4e8", colors: ["#2f5a3c", "#7a9a52", "#d3cf86"] },
      Dusk: { back: "#f8ede9", colors: ["#5a3358", "#a9577a", "#eaa88c"] },
      Coal: { back: "#f0c987", colors: ["#1c1412", "#5b2116", "#c4522b"] },
      Lagoon: { back: "#f6e7c4", colors: ["#123c43", "#2f7f78", "#e38a4f"] },
      ...glow("grain"),
    },
  },
  collage: {
    name: "Collage",
    still: 3,
    variants: {
      bench: {
        name: "Lab bench",
        make: collage("columns", ["rings", "plot", "board", "rays"]),
        note: "A switchboard, graph paper and two sets of ripples.",
      },
      loom: {
        name: "Loom",
        make: collage("bands", ["weave", "warp", "punch", "spool"]),
        note: "Woven cloth, threads, punched cards and spools.",
      },
      weather: {
        name: "Weather",
        make: collage("columns", ["isobars", "rain", "clouds", "halfsun", "vanes"]),
        note: "Pressure lines, rain, cloud, a low sun and wind arrows.",
      },
      garden: {
        name: "Garden",
        make: collage("squares", ["frond", "seeds", "pods", "furrows"]),
        note: "Fronds, seed heads, pods and ploughed rows on a square grid.",
      },
      facade: {
        name: "Façade",
        make: collage("split", ["arches", "stairs", "blinds", "bricks"]),
        note: "Arches, stairs, brick and windows that light up in turn.",
      },
      harbour: {
        name: "Harbour",
        make: collage("bands", ["sails", "swell", "flags", "portholes"]),
        note: "Sails, swell, bunting and round windows.",
      },
      circuit: {
        name: "Circuit",
        make: collage("split", ["traces", "rack", "chip", "pulse"]),
        note: "Copper traces, a server rack, a chip and its signals.",
      },
      library: {
        name: "Library",
        make: collage("columns", ["spines", "pages", "marbled", "globe"]),
        note: "Book spines, printed pages, marbled paper and a turning globe.",
      },
      railway: {
        name: "Railway",
        make: collage("split", ["rails", "flaps", "signals", "wheels"]),
        note: "Tracks, a departure board, signals and coupled wheels.",
      },
      music: {
        name: "Music",
        make: collage("columns", ["keys", "stave", "cones", "strings"]),
        note: "Piano keys, a stave, speakers and strings that ring.",
      },
    },
    palettes: {
      Quarry: {
        flat: ["#6b9a63", "#b9cdc2", "#7393bd", "#c95f36", "#e2d3ae"],
        dark: "#211a17",
        graph: "#d9c7a0",
        stone: "#dcd6c8",
        shell: "#f2efe8",
        ink: "#26211c",
        accent: "#b5441f",
      },
      Harbour: {
        flat: ["#3f6f8f", "#d9cfb8", "#b8c7cf", "#e0a03c", "#7f9fb0"],
        dark: "#13202b",
        graph: "#e6ddc6",
        stone: "#c9d3d2",
        shell: "#e8f0f2",
        ink: "#16222c",
        accent: "#c4522b",
      },
      Orchard: {
        flat: ["#c4522b", "#e7c66b", "#9db08a", "#f0d9c0", "#b98a94"],
        dark: "#2a1a22",
        graph: "#efe2c2",
        stone: "#e3d2c2",
        shell: "#fbe9dc",
        ink: "#2b1b1a",
        accent: "#5f7d4c",
      },
      Graphite: {
        flat: ["#8d8a83", "#c9c5bb", "#a19d94", "#e0ddd4", "#c4522b"],
        dark: "#1a1a19",
        graph: "#d6d3c9",
        stone: "#e4e1d9",
        shell: "#f4f2ec",
        ink: "#1d1c1a",
        accent: "#c4522b",
      },
      ...glow("collage"),
    },
  },
  plate: {
    name: "Plate",
    still: 0,
    /* a plate is printed once and stands still */
    variants: Object.fromEntries(
      Object.entries(MEANING).map(([subject, { caption }]) => [
        subject,
        {
          name: subject[0].toUpperCase() + subject.slice(1),
          make: PLATES[subject],
          gap: 1000,
          note: caption,
        },
      ]),
    ),
    palettes: PAPERS,
    /* bare paper to set type on, in one of the roles; not a picture, so nothing picks it */
    sheet: sheetOf,
  },
  curve: {
    name: "Curve",
    still: 9,
    variants: {
      guilloche: {
        name: "Guilloche",
        make: guilloche,
        note: "Banknote rosettes, ring over ring, turning against each other.",
      },
      harmonograph: {
        name: "Harmonograph",
        make: harmonograph,
        note: "The line left by a pen on two slowing pendulums.",
      },
      lissajous: {
        name: "Lissajous",
        make: lissajous,
        note: "A table of figures, one for each pair of whole numbers.",
      },
      epicycle: {
        name: "Epicycles",
        make: epicycle,
        note: "Wheels on wheels: a Fourier series drawing one closed line.",
      },
    },
    palettes: tones("Straw", "Slate", "Rust", "Night", "Madder"),
  },
  growth: {
    name: "Growth",
    still: 6,
    variants: {
      seedhead: {
        name: "Seed head",
        make: seedhead,
        note: "Each floret sits 137.5 degrees past the last, so none line up.",
      },
      coral: {
        name: "Coral",
        make: coral,
        gap: 64,
        note: "Two chemicals spread and react until they settle into a maze.",
      },
      herbarium: {
        name: "Herbarium",
        make: herbarium,
        note: "Plants grown from short rewriting rules, moving in a draught.",
      },
      ammonite: {
        name: "Ammonite",
        make: ammonite,
        note: "A shell on a logarithmic spiral that never stops growing.",
      },
    },
    palettes: tones("Rust", "Kelp", "Straw", "Madder", "Night"),
  },
  field: {
    name: "Field",
    still: 9,
    variants: {
      chladni: {
        name: "Chladni plates",
        make: chladni,
        gap: 64,
        note: "Sand on ringing plates gathers where the metal stays still.",
      },
      ripples: {
        name: "Ripples",
        make: ripples,
        gap: 64,
        note: "Rings of water that add up here and cancel there.",
      },
      magnet: {
        name: "Magnets",
        make: magnet,
        note: "Iron filings turning to follow the pull between poles.",
      },
      wind: {
        name: "Wind",
        make: wind,
        note: "Paths that never cross, with gusts running along them.",
      },
    },
    palettes: tones("Slate", "Kelp", "Straw", "Dusk", "Rust"),
  },
  tiling: {
    name: "Tiling",
    still: 5,
    variants: {
      truchet: {
        name: "Truchet",
        make: truchet,
        note: "One tile, turned at random. The ribbons always join.",
      },
      penrose: {
        name: "Penrose",
        make: penrose,
        note: "Two shapes that cover the plane and never repeat.",
      },
      starwork: {
        name: "Star work",
        make: starwork,
        note: "Woven stars whose points open and close.",
      },
      hyperbolic: {
        name: "Hyperbolic",
        make: hyperbolic,
        note: "Equal tiles in a curved space, with its edge infinitely far away.",
      },
    },
    palettes: tones("Rust", "Slate", "Kelp", "Madder", "Straw"),
  },
  chaos: {
    name: "Chaos",
    still: 11,
    variants: {
      lorenz: {
        name: "Lorenz",
        make: lorenz,
        note: "Three equations for weather. The path never repeats.",
      },
      silk: {
        name: "Silk",
        make: silk,
        note: "One point hopping more than a million times, counted like light on film.",
      },
      cascade: {
        name: "Cascade",
        make: cascade,
        note: "One answer splits into two, four, eight, then chaos.",
      },
    },
    palettes: tones("Slate", "Madder", "Dusk", "Straw", "Night"),
  },
}

export function create({
  pattern = "cells",
  variant,
  palette,
  seed = 7,
  grain = 0.6,
  w,
  h,
  card = null,
  facts = {},
  ground,
  scale = 1,
  font = 'Georgia, "Times New Roman", serif',
  createCanvas,
}) {
  const P = PATTERNS[pattern]
  if (!P)
    throw new Error(`Unknown pattern "${pattern}". Use one of: ${Object.keys(PATTERNS).join(", ")}`)
  const V = ground ? { make: P.sheet(ground) } : P.variants[variant ?? Object.keys(P.variants)[0]]
  if (!V)
    throw new Error(
      `Unknown variant "${variant}". Use one of: ${Object.keys(P.variants).join(", ")}`,
    )
  const pal =
    palette && typeof palette === "object"
      ? palette
      : P.palettes[palette ?? Object.keys(P.palettes)[0]]
  if (!pal)
    throw new Error(
      `Unknown palette "${palette}". Use one of: ${Object.keys(P.palettes).join(", ")}`,
    )
  const canvas =
    createCanvas ||
    ((a, b) => {
      const c = document.createElement("canvas")
      c.width = a
      c.height = b
      return c
    })
  const env = {
      w,
      h,
      seed: floor(seed),
      pal,
      card,
      facts,
      scale,
      font,
      canvas,
      grain: clamp(+grain),
    },
    paint = V.make(env)
  return {
    still: P.still,
    setGrain: (g) => {
      env.grain = clamp(+g)
    },
    frame: (ctx, t = P.still) => {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, w, h)
      ctx.clip()
      paint(ctx, t)
      ctx.restore()
    },
  }
}

export function draw(canvas, options = {}) {
  const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"),
    doc = canvas.ownerDocument,
    own = canvas.clientWidth === undefined,
    w0 = canvas.width,
    h0 = canvas.height
  let art,
    ctx,
    cost = 0,
    raf = 0,
    t = options.time ?? PATTERNS[options.pattern || "cells"]?.still ?? 4,
    seen = !globalThis.IntersectionObserver,
    gap =
      options.pattern === "grain"
        ? 64
        : PATTERNS[options.pattern || "cells"]?.variants[options.variant]?.gap || 31,
    size = "",
    dead = false,
    last = 0
  const build = () => {
    const w = own ? w0 : canvas.clientWidth,
      h = own ? h0 : canvas.clientHeight
    if (dead || !w || !h || size === `${w}x${h}`) return
    const k = own ? 1 : min(globalThis.devicePixelRatio || 1, 2),
      W = round(w * k),
      H = round(h * k)
    art = create({ scale: k, ...options, w, h })
    size = `${w}x${h}`
    if (canvas.width !== W) canvas.width = W
    if (canvas.height !== H) canvas.height = H
    ctx = canvas.getContext("2d")
    ctx.setTransform(k, 0, 0, k, 0, 0)
    art.frame(ctx, t)
  }
  const go = () => {
    const run = !dead && art && options.animate !== false && !calm?.matches && seen && !doc?.hidden
    if (!run) {
      globalThis.cancelAnimationFrame?.(raf)
      raf = 0
    } else if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(step)
    }
  }
  /* about 30 frames a second, fewer when a frame is costly, so the page keeps most of the time; pictures made pixel by pixel run at 15 */
  const step = (now) => {
    raf = requestAnimationFrame(step)
    const d = now - last
    if (d < max(gap, cost * 3)) return
    last = now
    t += min(d, 250) / 1000
    const a = performance.now()
    art.frame(ctx, t)
    cost += (performance.now() - a - cost) * 0.2
  }
  const ro =
      globalThis.ResizeObserver && !own
        ? new ResizeObserver(() => {
            build()
            go()
          })
        : null,
    io = globalThis.IntersectionObserver
      ? new IntersectionObserver(
          (e) => {
            seen = e[e.length - 1].isIntersecting
            go()
          },
          { rootMargin: "40px" },
        )
      : null
  build()
  ro?.observe(canvas)
  io?.observe(canvas)
  doc?.addEventListener?.("visibilitychange", go)
  calm?.addEventListener?.("change", go)
  go()
  return () => {
    dead = true
    go()
    ro?.disconnect()
    io?.disconnect()
    doc?.removeEventListener?.("visibilitychange", go)
    calm?.removeEventListener?.("change", go)
  }
}
