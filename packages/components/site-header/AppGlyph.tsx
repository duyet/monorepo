import { Glyph, GLYPH_NAMES, type GlyphName } from "../art/Glyph";

/** FNV-1a: the same app key always draws the same mark. */
function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * A small code-drawn mark for an app in the launcher menu. Known apps get a
 * meaning-matched formula; anything new falls back to the key's hash, so the
 * bank can grow without breaking existing marks.
 */
const APP_GLYPHS: Partial<Record<string, GlyphName>> = {
  home: "orbit",
  blog: "waves",
  photos: "eye",
  about: "rings",
  projects: "grid",
  ls: "steps",
  cv: "maze",
  insights: "rays",
  "llm-timeline": "comet",
  "ai-percentage": "bloom",
  "x-algo": "knot",
  aesthetic: "spiral",
  burn: "arcs",
  tip: "bloom",
  news: "waves",
  agents: "hex",
  kb: "knot",
  html: "tiles",
  mcp: "orbit",
  homelab: "grid",
};

export function AppGlyph({
  appKey,
  className,
}: {
  appKey: string;
  className?: string;
}) {
  const h = hash(appKey);
  return (
    <Glyph
      name={APP_GLYPHS[appKey] ?? GLYPH_NAMES[h % GLYPH_NAMES.length] ?? "spiral"}
      seed={h % 97}
      n={5 + (h % 7)}
      className={className}
    />
  );
}
