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
- Color comes from art that the page draws itself, with math, in
  `packages/components/art`. No photos of textiles, no image files. It shows up
  as the band at the foot of the page (`SiteFooter`), loose pixels in the
  margins (`ArtBackground`), the big word that opens an index page (`WordArt`),
  pictures on cards (`ArtCanvas`), and small line drawings (`Glyph`).
- Blocks (`editorial/Block`) carry the same colors as flat surfaces. Text on a
  block uses the `--rd-text*` tokens; the block sets them for its own color.
- Charts keep the colors that tell their series apart.
- One font: Geist, with Geist Mono for dates and numbers. No serif, no uppercase
  labels. The CV document is the only exception.
- Square corners, no shadows. Round is for status dots only.
- No lines. Separate with space, then with a grey fill (`--rd-surface`). Only a
  form field on the page background has a border (`--rd-border-2`).
- Hover is an underline on a row title, or one step darker on a fill.

## Layout

- Start with the real app content, not a marketing landing page.
- Use left-aligned page headers with clear hierarchy.
- One column, 640px of content (`--rd-maxw`, `--rd-pad`), on every screen size.
  No side rails. Do not place cards inside cards.
- Keep it simple: the art is the decoration, the text is short. Open an index
  page with its word in art and one short sentence, then the content.
- Lists of posts are plain rows of text: title, category, date. No thumbnails.
- Blocks are for a few things of one kind, such as topics or notes. A block has
  a drawing, a name and a number or date. Give blocks 20 to 24px of padding and
  8px between them.
- Sections are 48 to 64px apart.
- No walls of text. If a page has three paragraphs in a row before anything to
  look at, cut them or move them to a page of their own.

## Mobile

- Test around 390px width before finishing.
- No horizontal overflow. Check:
  `document.documentElement.scrollWidth - document.documentElement.clientWidth`.
- Use `min-w-0`, `break-words`, `truncate`, or responsive wrapping for long
  titles, tags, URLs, dates, and labels.
- Avoid fixed-height blocks that can clip translated or long text.

## App Notes

- `apps/home`: project tiles, then the latest posts and notes as rows. The full
  story is on `/about`.
- `apps/blog`: the listing nests child posts under their parent (`parent:`) and
  links a follow-up to the post it continues (`quote:`).
- `apps/homelab`: always dark.
- `apps/burns`: a full-screen app that keeps its own look. No footer, no site links, no art.
- `apps/photos`, `apps/aesthetic`: the images are the page, so the gallery is
  wider than the column; lightboxes stay dark.
- `apps/cv`: Computer Modern for the document, Geist for the header and footer.
