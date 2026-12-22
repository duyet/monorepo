/** Panels drawn by packages/components/art, in the order the showcase uses them. */
const PANELS = [
  "/art/dial-rust.webp",
  "/art/collage-harbor.webp",
  "/art/grain-dusk.webp",
  "/art/dial-green.webp",
  "/art/collage-plum.webp",
  "/art/grain-amber.webp",
  "/art/dial-blue.webp",
  "/art/collage-garden.webp",
  "/art/grain-moss.webp",
  "/art/dial-ochre.webp",
] as const;

/** Each project gets its own panel; the list wraps around. */
export function panelFor(index: number): string {
  return PANELS[index % PANELS.length];
}
