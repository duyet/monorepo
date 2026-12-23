import {
  Glyph,
  GLYPH_NAMES,
  type GlyphName,
} from "@duyet/components/art/Glyph";
import { APPS, CATEGORY_ORDER } from "@duyet/components/site-header/apps";
import { createFileRoute } from "@tanstack/react-router";
import { SITE_TITLE } from "../lib/site";

export const Route = createFileRoute("/icons")({
  head: () => ({
    meta: [
      { title: `Launcher icons | ${SITE_TITLE}` },
      {
        name: "description",
        content:
          "Demo of code-generated marks for the global app switcher icons.",
      },
    ],
  }),
  component: Page,
});

type Style = "line" | "tile" | "solid";

const STYLES: { key: Style; label: string; note: string }[] = [
  { key: "line", label: "Line", note: "The mark alone, in the text color." },
  { key: "tile", label: "Tile", note: "The mark on a quiet card." },
  { key: "solid", label: "Solid", note: "The mark knocked out of ink." },
];

/** FNV-1a: the same app key always draws the same mark. */
function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function markOf(key: string): { name: GlyphName; seed: number; n: number } {
  const h = hash(key);
  return {
    name: GLYPH_NAMES[h % GLYPH_NAMES.length] ?? "spiral",
    seed: h % 97,
    n: 5 + (h % 7),
  };
}

function AppMark({
  appKey,
  style,
  size = 20,
}: {
  appKey: string;
  style: Style;
  size?: number;
}) {
  const { name, seed, n } = markOf(appKey);
  const glyph = <Glyph name={name} seed={seed} n={n} className="size-full" />;

  if (style === "line") {
    return (
      <span
        className="shrink-0 text-foreground"
        style={{ width: size, height: size }}
      >
        {glyph}
      </span>
    );
  }

  const box = size + 6;
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-md ${
        style === "tile"
          ? "bg-background text-foreground"
          : "bg-foreground text-background"
      }`}
      style={{ width: box, height: box }}
    >
      <span style={{ width: size - 2, height: size - 2 }}>{glyph}</span>
    </span>
  );
}

function MenuMock({ style }: { style: Style }) {
  return (
    <div className="w-full rounded-lg bg-muted/70 p-3">
      {CATEGORY_ORDER.map((category) => {
        const apps = APPS.filter((app) => app.category === category);
        if (apps.length === 0) return null;
        return (
          <div key={category} className="mb-4 last:mb-0">
            <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {category}
            </p>
            <ul className="grid grid-cols-2 gap-x-3">
              {apps.map((app) => (
                <li
                  key={app.key}
                  className="flex min-w-0 items-center gap-2 py-1 text-sm"
                >
                  <AppMark appKey={app.key} style={style} />
                  <span className="truncate">{app.name}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function Page() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-display text-4xl leading-[1.05] sm:text-5xl">
        Launcher icons
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Code-generated SVG marks for the global app switcher. Each app key
        hashes to a stable formula, so the same app always draws the same mark
        and nothing has to be stored.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {STYLES.map((style) => (
          <section key={style.key}>
            <h2 className="font-display text-xl">{style.label}</h2>
            <p className="mb-3 text-xs text-muted-foreground">{style.note}</p>
            <MenuMock style={style.key} />
          </section>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl">At size</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          The line mark at 16, 20, 28, 40 and 64 px.
        </p>
        <div className="flex flex-wrap items-end gap-6">
          {[16, 20, 28, 40, 64].map((size) => (
            <div key={size} className="flex flex-col items-center gap-2">
              <div className="flex gap-4">
                {APPS.slice(0, 4).map((app) => (
                  <AppMark
                    key={app.key}
                    appKey={app.key}
                    style="line"
                    size={size}
                  />
                ))}
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                {size}px
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
