# MDX Components Guide

This blog supports interactive MDX components inspired by [HTML Effectiveness Patterns](https://thariqs.github.io/html-effectiveness/). These components make your posts more engaging and readable.

## A component for one post

For something only one post needs, such as a clickable demo:

1. Add `components/custom/<name>/index.tsx` with a default export. Keep its data and CSS in the same folder.
2. Put a slot in the post, `.md` or `.mdx`, on its own line. The text inside is what the static page and the raw `.md` file show:

```html
<div data-component="<name>">What to show without JavaScript.</div>
```

There is nothing to register. Each folder is its own chunk, so other posts do not download it. The build fails if a post names a folder that does not exist. See `components/custom/posting-app` for an example.

---

## A design for one post

A post can have its own header and styles. Without `design` it keeps the normal title, metadata and cover.

1. Add `designs/<name>/index.tsx`. Export a `Header` to replace the top of the page, or leave it out to keep the normal one. `Header` gets `post`, `lang` and `hasEnglish`.
2. Put the CSS in `designs/<name>/style.css` and import it from `index.tsx`. Start every rule with `.post-reader[data-design="<name>"]`, because the file loads with every post.
3. Set `design: <name>` in the frontmatter. The build fails if the folder does not exist.

A `Header` must have exactly one `<h1>`. To set the title over a picture, keep it as real text, and give the picture a `width` and `height`. Use `PostMeta` (`src/routes/$year/$month/-post-meta.tsx`) for the date, category, language, markdown, subscribe and comment row.

The header is in the static HTML, so keep the design small. A heavy demo stays a component in `components/custom`. See `designs/anyrouter-2026` for an example.

---

## Available Components

### Collapsible

Expandable sections for long content or technical details.

```mdx
<Collapsible title="Advanced Usage">
  Content that can be collapsed...
</Collapsible>
```

**Props:**
- `title` (required): Section heading
- `defaultOpen`: Start expanded (default: `false`)
- `variant`: `"default"` | `"muted"` | `"accent"`

---

### MarginNote, MarginBlock, InlineNote

Add contextual notes without breaking flow.

```mdx
This is a concept <MarginNote>A brief explanation</MarginNote> in the text.

<MarginBlock position="right">
  Longer aside content that appears in the margin on desktop.
</MarginBlock>

This is an <InlineNote>inline note</InlineNote> for quick context.
```

---

### DesignSwatches, ColorPalette

Display design tokens and color palettes visually.

```mdx
<DesignSwatches
  title="Primary Colors"
  variant="colors"
  swatches={[
    { name: "Coral", value: "#cc785c", description: "Primary accent" },
    { name: "Clay", value: "#d97757", description: "Background tone" },
  ]}
/>

<ColorPalette
  name="Coral Palette"
  colors={[
    { shade: "50", value: "#fdf2f0" },
    { shade: "100", value: "#fbe6e1" },
    { shade: "500", value: "#cc785c" },
  ]}
/>
```

---

### Timeline, StatusBadge

Visual timelines for project roadmaps, changelogs, or history.

```mdx
<Timeline
  items={[
    { date: "2024-01", title: "Project Start", status: "completed" },
    { date: "2024-03", title: "Alpha Release", status: "completed" },
    { date: "2024-06", title: "Beta Release", status: "in-progress" },
    { date: "2024-09", title: "v1.0 Release", status: "planned" },
  ]}
/>

<StatusBadge status="in-progress">In Development</StatusBadge>
```

---

### AnnotatedDiff, SideBySideDiff

Code review with annotations and side-by-side comparisons.

```mdx
<AnnotatedDiff
  language="typescript"
  lines={[
    { type: "removed", content: "const old = 'deprecated'", lineNumber: 1 },
    { type: "added", content: "const new = 'modern'", lineNumber: 1, annotation: "Updated API" },
    { type: "neutral", content: "export function example() {}", lineNumber: 2 },
  ]}
/>

<SideBySideDiff
  before="const oldWay = 'legacy';"
  after="const newWay = 'modern';"
/>
```

---

### Callout

Highlighted information boxes with semantic variants.

```mdx
<Callout variant="info" title="Information">
  Helpful information for readers.
</Callout>

<Callout variant="warning" title="Warning">
  Something to be careful about.
</Callout>

<Callout variant="tip" title="Pro Tip">
  Expert advice for readers.
</Callout>

<Callout variant="error" title="Error">
  Something that went wrong.
</Callout>

<Callout variant="success" title="Success">
  Achievement or milestone.
</Callout>
```

---

### ChartGrid, StatGrid, StatCard

Simple data visualization for metrics and statistics.

```mdx
<ChartGrid
  title="Performance Metrics"
  type="bar"
  items={[
    { label: "Requests/sec", value: 1250, max: 2000, color: "#cc785c" },
    { label: "Latency (p95)", value: 45, max: 100, unit: "ms" },
    { label: "Error Rate", value: 0.02, max: 1, unit: "%" },
  ]}
/>

<StatGrid
  stats={[
    { label: "Users", value: "12.5K", change: 15 },
    { label: "Revenue", value: "$45K", change: -5 },
    { label: "Growth", value: "23%", change: 8 },
  ]}
/>
```

---

## Existing Components

These components were already available and continue to work:

- **Tabs**: Tabbed interface for multiple code examples or views
- **Steps, Step**: Collapsible step-by-step guides
- **CardGrid**: Grid of content cards
- **ClaudeCard**: Anthropic-style cards with nested options
- **PricingTable**: Feature comparison tables
- **ComparisonList**: Side-by-side feature comparisons
- **InfoBox**: Highlighted information boxes
- **Mermaid**: Diagrams and flowcharts

## Styling Notes

All components use the blog's design tokens:
- Colors: `var(--primary)`, `var(--ink)`, `var(--body)`, `var(--muted)`
- Surfaces: `var(--surface-card)`, `var(--surface-soft)`
- Borders: `var(--hairline)`, `var(--border-subtle)`

Dark mode is supported automatically through CSS variables.
