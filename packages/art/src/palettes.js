/* Turns five colours, dark to light, and an accent into a palette for each of the four cover families.
   AnyRouter's own palettes come from here, and so does a card in a model lab's colours. */
import { mix } from "./core.js"

export function paletteFrom([c0, c1, c2, c3, c4], accent = c3) {
  return {
    cells: { tissue: [c0, c1, c2, c3, c4], wall: mix(c4, c3, 0.25), stain: c0, spot: accent },
    dial: { left: mix(c0, c1, 0.55), right: c2, ink: c4, face: mix(c0, c1, 0.25), accent },
    grain: { back: c4, colors: [c0, mix(c1, c2, 0.4), c2, c3] },
    collage: {
      flat: [c2, c3, mix(c1, c2, 0.5), mix(c4, c3, 0.35), accent],
      dark: c0,
      graph: mix(c4, c3, 0.3),
      stone: mix(c3, c4, 0.35),
      shell: c4,
      ink: c0,
      accent,
    },
  }
}

/* AnyRouter: a deep ground, one bright hue and butter light. The butter is in all five, so they read as one set */
export const GLOW = {
  Amber: paletteFrom(["#1a0a03", "#5a2003", "#bb4d00", "#f2a23c", "#fbeba7"], "#e4572e"),
  Copper: paletteFrom(["#1c0708", "#5b1616", "#b5382a", "#f08a5d", "#fde2b3"], "#f2b03c"),
  Indigo: paletteFrom(["#0b0d2a", "#1f2566", "#3f4fc4", "#8ea2f5", "#fbeec2"], "#f2a23c"),
  Teal: paletteFrom(["#04191b", "#0b4146", "#14808a", "#6cc5b9", "#fbeec2"], "#f28a3c"),
  Plum: paletteFrom(["#1b0720", "#4d1650", "#9a3486", "#e88bb0", "#fdeac4"], "#f2a23c"),
}

/* The papers and inks of the "plate" family; the roles are in press.js. `paper` lies under a card's type, so it is light
   enough for dark ink and never white. Each set has one light, one warm, one cool and one deep panel, and one accent. */
const papers = (paper, pale, tint, second, deep, spot) => ({
  paper,
  pale,
  tint,
  second,
  deep,
  ink: mix("#1b1814", deep, 0.22),
  chalk: mix("#f5eedb", paper, 0.18),
  spot,
})
export const PAPERS = {
  /* AnyRouter */
  Butter: papers("#f2dd9c", "#fbf6e3", "#e7b25a", "#9cc0b6", "#24435f", "#c5452a"),
  Sage: papers("#c3d8cb", "#f6f3e4", "#f1d988", "#86aed0", "#1d4640", "#d0522e"),
  Sky: papers("#b7d0e6", "#f7f4e9", "#f3dd96", "#93b89f", "#1c3d6e", "#cf5530"),
  Clay: papers("#edc2a2", "#faf2e1", "#e4b14e", "#8fb5b6", "#54262f", "#b63a2b"),
  Lilac: papers("#d3c8e6", "#f8f3ea", "#f1d286", "#9dbbd8", "#3a2d66", "#d2563a"),
  Fern: papers("#bcd2a0", "#f7f4e2", "#f3e09c", "#e7b49a", "#22472f", "#c6462b"),
  /* duyet.net */
  Kraft: papers("#dccfb9", "#f5eede", "#cdaf84", "#9db3ab", "#43301f", "#b5472b"),
  Stone: papers("#d3cdc0", "#fcf8ea", "#f5dd95", "#aabab2", "#2b333d", "#bf492c"),
  Cyanotype: papers("#c9d8e2", "#f5f3e9", "#e2cf9f", "#a3c2d6", "#174678", "#c4502f"),
  Lichen: papers("#d3dabc", "#f6f3e3", "#b7c58b", "#e3c795", "#2a4130", "#b94a2a"),
  "Madder rose": papers("#e9cdc4", "#faf3e8", "#dda796", "#a9c1c6", "#552834", "#a93a35"),
  "Slate blue": papers("#cbd2e0", "#f6f3ea", "#e9ca8a", "#9fb3cf", "#28304f", "#c4552f"),
}
