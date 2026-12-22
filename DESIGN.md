# Public App Design Direction

Companion to the **Public App UI Direction** section of
[`docs/ai/internal-knowledge.md`](docs/ai/internal-knowledge.md). That section
is the source of truth; if this file and that section disagree, follow
`internal-knowledge.md`.

Use this note when refreshing public apps such as `apps/home` and `apps/blog`.
Keep the product content, routes, data loading, auth, and app workflows intact.

## Direction

- One theme for every app: warm paper, near-black ink, one clay accent. It lives
  in `packages/components/styles.css` as `--rd-*`. Apps do not redefine it.
- `<ArtBackground />` (slow drifting pixels) sits behind every page. Leave page
  wrappers without a background so it shows. It is our own pixel "D" motif: do
  not copy the logos, mascots or fonts of other sites.
- One font: Geist, with Geist Mono for labels, dates and numbers. No serif. The
  CV document is the only exception.
- Square corners, no shadows, no gradients. Round is for status dots only.
- Group with hairlines and space before boxed panels.
- Accent is rare: hover, focus, one mark per view. Primary actions are ink.

## Layout

- Start with the real app content, not a marketing landing page.
- Use left-aligned page headers with clear hierarchy.
- Keep sections full-width or simply constrained. Do not place cards inside
  cards.
- For lists, prefer rows separated by thin borders.
- For grids, prefer simple bordered tiles with no shadow and minimal padding.
- Keep copy short and scannable. Do not use large feature-card descriptions.

## Mobile

- Test around 390px width before finishing.
- No horizontal overflow. Check:
  `document.documentElement.scrollWidth - document.documentElement.clientWidth`.
- Use `min-w-0`, `break-words`, `truncate`, or responsive wrapping for long
  titles, tags, URLs, dates, and labels.
- Keep grids as one column on mobile, then add columns only where content stays
  readable.
- Avoid fixed-height blocks that can clip translated or long text.

## App Notes

- `apps/home`, `apps/blog`: a narrow rail on the left, rows on the right
  (`editorial/Split`). Blog rows carry a pixel glyph per category.
- `apps/homelab`: always dark.
- `apps/burns`: no shared header; the total is the page title.
- `apps/photos`, `apps/aesthetic`: the images are the page; lightboxes stay dark.
- `apps/cv`: Computer Modern for the document, Geist for the header and footer.
