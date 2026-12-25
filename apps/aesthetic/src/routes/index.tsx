import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { CodeArt } from "../components/CodeArt";
import { LetterTitle } from "../components/LetterTitle";
import { Lightbox, type LightboxSubject } from "../components/Lightbox";
import { PatternCard } from "../components/PatternCard";
import anthropicData from "../data/anthropic.json";
import patternsData from "../data/patterns.json";
import twinsData from "../data/twins.json";
import {
  ANTHROPIC_FAMILIES,
  type ArtLayer,
  combine,
  combineAll,
  describePiece,
  hash,
  mixCount,
  reproduce,
  reproduceLabel,
  stackLabel,
  type TwinRef,
} from "../lib/code-mix";
import type { Pattern, PatternsFile } from "../lib/patterns";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/site";

const data = patternsData as PatternsFile;
const twins = twinsData as Record<
  string,
  {
    pattern: string;
    variant: string;
    seed: number;
    palette: Record<string, unknown>;
  }
>;

interface AnthropicItem {
  id: string;
  sourceUrl: string;
  palette: string[];
}

const anthropic = (anthropicData as { items: AnthropicItem[] }).items;
const ANTHROPIC_HOME = "https://www.anthropic.com/";

const CODE_ASPECTS = [
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[3/4]",
  "aspect-[4/3]",
  "aspect-[5/6]",
];

/** One code drawing every few images, so the mixed view stays mostly photos. */
const CODE_EVERY = 4;
const BLUE_POST = "https://x.com/unseenai/status/2136472366972612867";
/** One drawing per photo. Quiet scenes have no film specks. */
const BLUE_SCENES: {
  variant: string;
  sky: string;
  ground: string;
  quiet?: boolean;
}[] = [
  { variant: "pool", sky: "#1a4ec8", ground: "#3d78e0", quiet: true },
  { variant: "night", sky: "#071428", ground: "#16325a" },
  { variant: "fold", sky: "#1a408c", ground: "#4a86d0", quiet: true },
  { variant: "arc", sky: "#071018", ground: "#12305a" },
  { variant: "dune", sky: "#3a78d4", ground: "#2a62b8" },
  { variant: "ribbon", sky: "#0c1848", ground: "#1a3a88" },
  { variant: "halo", sky: "#1a3068", ground: "#3a6cb8", quiet: true },
];
const ANTHROPIC_EVERY = 6;
/** Distinct Anthropic mixes per pulled palette. */
const ANTHROPIC_TAKES = 3;

type Filter = "all" | "original" | "code";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "original", label: "Original" },
  { key: "code", label: "Code" },
];

interface CodeEntry {
  kind: "code";
  key: string;
  id: string;
  title: string;
  label: string;
  seed: number;
  aspect: string;
  layers: ArtLayer[];
  animate: boolean;
  colors: string[];
  twin: TwinRef | null;
  pattern?: Pattern;
  sourceUrl: string;
  sourceName: string;
  captionHref?: string;
  tags: string[];
  about: string;
}

type Entry = { kind: "image"; pattern: Pattern; index: number } | CodeEntry;

type OpenState =
  { kind: "photo"; index: number } | { kind: "code"; entry: CodeEntry };

function twinOf(id: string): TwinRef | null {
  const twin = twins[id];
  if (!twin) return null;
  return { pattern: twin.pattern, variant: twin.variant, seed: twin.seed };
}

function aspectFor(id: string, salt: number): string {
  return (
    CODE_ASPECTS[(hash(`${id}:${salt}`) >>> 0) % CODE_ASPECTS.length] ??
    CODE_ASPECTS[0]
  );
}

function cardSeed(id: string): number {
  return hash(id) % 100000;
}

function withMeaning<T extends { layers: ArtLayer[] }>(
  entry: T
): T & { tags: string[]; about: string } {
  const meaning = describePiece(entry.layers);
  return { ...entry, tags: meaning.tags, about: meaning.about };
}

function mixEntry(pattern: Pattern): CodeEntry {
  const seed = hash(pattern.id);
  const twin = twinOf(pattern.id);
  const layers = combine(pattern.palette, seed, mixCount(seed));
  return withMeaning({
    kind: "code",
    key: `mix-${pattern.id}`,
    id: pattern.id,
    title: pattern.title,
    label: stackLabel(layers),
    seed: cardSeed(pattern.id),
    aspect: aspectFor(pattern.id, 2),
    layers,
    animate: true,
    colors: pattern.palette,
    twin,
    pattern,
    sourceUrl: pattern.source.url,
    sourceName: pattern.source.name,
  });
}

function reproduceEntry(pattern: Pattern): CodeEntry {
  const twin = twinOf(pattern.id);
  const layers = reproduce(pattern.palette, twin);
  return withMeaning({
    kind: "code",
    key: `repro-${pattern.id}`,
    id: pattern.id,
    title: pattern.title,
    label: reproduceLabel(layers),
    seed: twin?.seed ?? cardSeed(pattern.id),
    aspect: aspectFor(pattern.id, 1),
    layers,
    animate: true,
    colors: pattern.palette,
    twin,
    pattern,
    sourceUrl: pattern.source.url,
    sourceName: pattern.source.name,
  });
}

function allEntry(pattern: Pattern): CodeEntry {
  const twin = twinOf(pattern.id);
  const layers = combineAll(pattern.palette, hash(pattern.id));
  return withMeaning({
    kind: "code",
    key: `all-${pattern.id}`,
    id: pattern.id,
    title: pattern.title,
    label: "All",
    seed: cardSeed(pattern.id),
    aspect: aspectFor(pattern.id, 3),
    layers,
    animate: false,
    colors: pattern.palette,
    twin,
    pattern,
    sourceUrl: pattern.source.url,
    sourceName: pattern.source.name,
  });
}

function anthropicEntry(item: AnthropicItem, key: string, salt = 0): CodeEntry {
  const seed = (hash(item.id) + salt * 997) >>> 0;
  const layers = combine(
    item.palette,
    seed,
    mixCount(seed),
    ANTHROPIC_FAMILIES
  );
  const meaning = describePiece(layers);
  return {
    kind: "code",
    key,
    id: item.id,
    title: "Anthropic",
    label: salt === 0 ? "Anthropic" : `Anthropic · ${meaning.tags[0] ?? "mix"}`,
    seed: seed % 100000,
    aspect: aspectFor(item.id, salt),
    layers,
    animate: true,
    colors: item.palette,
    twin: null,
    sourceUrl: ANTHROPIC_HOME,
    sourceName: "Anthropic",
    captionHref: ANTHROPIC_HOME,
    tags: meaning.tags,
    about: meaning.about,
  };
}

function blueEntry(index: number): CodeEntry {
  const scene = BLUE_SCENES[index] ?? BLUE_SCENES[0];
  const seed = 1100 + index * 17;
  const palette = {
    back: scene.ground,
    sky: scene.sky,
    ground: scene.ground,
    ...(scene.quiet ? { quiet: 1 } : {}),
  };
  const layers: ArtLayer[] = [
    {
      family: "blue",
      variant: scene.variant,
      palette,
      seed,
      blend: "normal",
      opacity: 1,
    },
  ];
  return withMeaning({
    kind: "code",
    key: `blue-${scene.variant}`,
    id: `blue-${scene.variant}`,
    title: "Blue",
    label: scene.variant,
    seed,
    aspect: "aspect-[1/2]",
    layers,
    animate: false,
    colors: [scene.sky, scene.ground, "#f08a4a", "#f6d27a"],
    twin: { pattern: "blue", variant: scene.variant, seed },
    sourceUrl: BLUE_POST,
    sourceName: "unseen",
    captionHref: BLUE_POST,
  });
}

function buildEntries(filter: Filter, patterns: Pattern[]): Entry[] {
  const mixed: Entry[] = [];
  if (filter !== "original") {
    for (let index = 0; index < BLUE_SCENES.length; index++) {
      mixed.push(blueEntry(index));
    }
  }
  if (filter === "code") {
    for (const item of anthropic) {
      for (let salt = 0; salt < ANTHROPIC_TAKES; salt++) {
        mixed.push(anthropicEntry(item, `anthropic-${item.id}-${salt}`, salt));
      }
    }
  }
  patterns.forEach((pattern, index) => {
    if (filter !== "code") mixed.push({ kind: "image", pattern, index });
    if (filter === "original") return;
    if (filter === "all") {
      if (anthropic.length > 0 && (index + 1) % ANTHROPIC_EVERY === 0) {
        const item =
          anthropic[Math.floor(index / ANTHROPIC_EVERY) % anthropic.length];
        const salt = index % ANTHROPIC_TAKES;
        if (item) {
          mixed.push(
            anthropicEntry(item, `anthropic-${item.id}-${index}`, salt)
          );
        }
      }
      if ((index + 1) % CODE_EVERY === 0) mixed.push(mixEntry(pattern));
      return;
    }
    mixed.push(reproduceEntry(pattern));
    mixed.push(mixEntry(pattern));
    if ((index + 1) % 6 === 0) mixed.push(allEntry(pattern));
  });
  return mixed;
}

function subjectFromPhoto(pattern: Pattern): LightboxSubject {
  return {
    id: `photo:${pattern.id}`,
    likeId: pattern.id,
    title: pattern.title,
    colors: pattern.palette,
    twin: twinOf(pattern.id),
    pattern,
    startInCode: false,
    sourceUrl: pattern.source.url,
    sourceName: pattern.source.name,
    creator: pattern.source.creator,
    license: pattern.source.license,
  };
}

function subjectFromCode(entry: CodeEntry): LightboxSubject {
  return {
    id: `code:${entry.key}`,
    likeId: entry.pattern?.id ?? entry.id,
    title: entry.title,
    colors: entry.colors,
    twin: entry.twin,
    pattern: entry.pattern ?? null,
    pinnedLayers: entry.layers,
    pinnedAnimate: entry.animate,
    startInCode: true,
    sourceUrl: entry.sourceUrl,
    sourceName: entry.sourceName,
    creator: entry.pattern?.source.creator,
    license: entry.pattern?.source.license,
  };
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${SITE_TITLE} | duyet.net` },
      { name: "description", content: SITE_DESCRIPTION },
    ],
  }),
  component: Page,
});

function Page() {
  const patterns = data.patterns;
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<OpenState | null>(null);

  const openPhoto = useCallback(
    (pattern: Pattern) => {
      const index = patterns.findIndex((item) => item.id === pattern.id);
      if (index >= 0) setOpen({ kind: "photo", index });
    },
    [patterns]
  );
  const step = useCallback(
    (delta: number) => {
      setOpen((current) => {
        if (current?.kind !== "photo" || patterns.length === 0) {
          return current;
        }
        const index =
          (current.index + delta + patterns.length) % patterns.length;
        return { kind: "photo", index };
      });
    },
    [patterns.length]
  );
  const close = useCallback(() => setOpen(null), []);
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);

  const entries = useMemo(
    () => buildEntries(filter, patterns),
    [patterns, filter]
  );

  const subject = useMemo(() => {
    if (!open) return null;
    if (open.kind === "code") return subjectFromCode(open.entry);
    const pattern = patterns[open.index];
    return pattern ? subjectFromPhoto(pattern) : null;
  }, [open, patterns]);

  const photoIndex = open?.kind === "photo" ? open.index : 0;

  return (
    <>
      <header className="mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pt-5 pb-2">
        <LetterTitle />
      </header>

      <section className="mx-auto w-full max-w-[1800px] flex-1 px-1 py-3">
        {patterns.length === 0 ? (
          <p className="px-3 text-sm text-muted-foreground">
            Nothing collected yet.
          </p>
        ) : (
          <>
            <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 bg-background px-2 py-1 text-xs text-muted-foreground">
              <div
                role="group"
                aria-label="Source"
                className="flex items-center gap-1"
              >
                {FILTERS.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={filter === option.key}
                    onClick={() => setFilter(option.key)}
                    className={`rounded-md px-2.5 py-1 transition ${
                      filter === option.key
                        ? "bg-foreground text-background"
                        : "hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <span className="ml-auto font-mono text-[10px] tabular-nums">
                {entries.length}
              </span>
            </div>

            <div className="columns-2 gap-1 sm:columns-3 md:columns-4 lg:columns-5 2xl:columns-6">
              {entries.map((entry) =>
                entry.kind === "image" ? (
                  <PatternCard
                    key={entry.pattern.id}
                    pattern={entry.pattern}
                    onOpen={openPhoto}
                    priority={entry.index < 6}
                  />
                ) : (
                  <CodeArt
                    key={entry.key}
                    layers={entry.layers}
                    seed={entry.seed}
                    label={entry.label}
                    aspect={entry.aspect}
                    animate={entry.animate}
                    captionHref={entry.captionHref}
                    tags={entry.tags}
                    about={entry.about}
                    onOpen={() => setOpen({ kind: "code", entry })}
                  />
                )
              )}
            </div>
          </>
        )}
      </section>

      <footer className="mx-auto w-full max-w-[var(--rd-maxw)] px-[var(--rd-pad)] pb-10">
        <Link
          to="/contribute"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Add a pattern →
        </Link>
      </footer>

      <Lightbox
        subject={subject}
        index={photoIndex}
        total={patterns.length}
        showNav={open?.kind === "photo"}
        onClose={close}
        onPrev={prev}
        onNext={next}
      />
    </>
  );
}
