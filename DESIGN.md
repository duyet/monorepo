# Public App Design Direction

Companion to the **Public App UI Direction** section of
[`docs/ai/internal-knowledge.md`](docs/ai/internal-knowledge.md). That section
is the source of truth; if this file and that section disagree, follow
`internal-knowledge.md`.

Use this note when refreshing public apps such as `apps/home` and `apps/blog`.
Keep the product content, routes, data loading, auth, and app workflows intact.

## Direction

- One theme for every app: a white page (near-black in dark), black ink, greys.
  There is no accent color. It lives in `packages/components/styles.css` as
  `--rd-*`. Apps do not redefine it.
- Art is the only color in the chrome, and it keeps its real colors: a museum
  textile at the foot of the page (`SiteFooter`), a few pixels of the same
  textile in the margins (`ArtBackground`), a drawn panel on the home page.
  Charts keep the colors that tell their series apart.
- One font: Geist, with Geist Mono for dates, numbers and the title of an index
  page. No serif, no uppercase labels. The CV document is the only exception.
- Square corners, no shadows. Round is for status dots only.
- No lines. Separate with space, then with a grey fill (`--rd-surface`). Only a
  form field on the page background has a border (`--rd-border-2`).
- Hover is an underline on a row title, or one step darker on a fill.

## Layout

- Start with the real app content, not a marketing landing page.
- Use left-aligned page headers with clear hierarchy.
- One column, 640px of content (`--rd-maxw`, `--rd-pad`), on every screen size.
  No side rails. Do not place cards inside cards.
- Lists are single-line rows: title, grey description, mono date or label on the
  right. Sections are 48px apart.
- Only small number tiles and image galleries may sit side by side.
- Keep copy short and scannable. Do not use large feature-card descriptions.

## Mobile

- Test around 390px width before finishing.
- No horizontal overflow. Check:
  `document.documentElement.scrollWidth - document.documentElement.clientWidth`.
- Use `min-w-0`, `break-words`, `truncate`, or responsive wrapping for long
  titles, tags, URLs, dates, and labels.
- Avoid fixed-height blocks that can clip translated or long text.

## App Notes

- `apps/home`, `apps/blog`: a heading, then its rows (`editorial/Split`,
  `editorial/Row`).
- `apps/homelab`: always dark.
- `apps/burns`: a full-screen app that keeps its own look. No footer, no site links, no art.
- `apps/photos`, `apps/aesthetic`: the images are the page, so the gallery is
  wider than the column; lightboxes stay dark.
- `apps/cv`: Computer Modern for the document, Geist for the header and footer.
