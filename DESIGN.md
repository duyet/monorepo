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
  as the band at the foot of the page (`SiteFooter`), covers and one panel per
  page (`ArtCanvas`), the big word that opens a small app (`WordArt`), and small
  line drawings (`Glyph`). The page margins stay empty. It never sits behind text, and it always has visible grain.
- Blocks (`editorial/Block`) carry the same colors as flat surfaces. Text on a
  block uses the `--rd-text*` tokens; the block sets them for its own color.
- Charts keep the colors that tell their series apart.
- One font: Geist, with Geist Mono for dates and numbers. No serif, no uppercase
  labels. The CV document is the only exception.
- Square corners, no shadows. Round is for status dots only.
- No lines. Separate with space, then with a grey fill (`--rd-surface`). Two
  exceptions: a form field on the page background has a border
  (`--rd-border-2`), and a table has a dark line under its header and faint
  lines between rows. A table has no box, no vertical lines and no zebra fill.
- Hover is an underline on a row title, or one step darker on a fill.

## Layout

- Start with the real app content, not a marketing landing page.
- Use left-aligned page headers with clear hierarchy.
- One column, 640px of content (`--rd-maxw`, `--rd-pad`), on every screen size.
  No side rails. Do not place cards inside cards. In a blog post, tables and
  pictures may be wider than the text (see App Notes).
- Keep it simple: the art is the decoration, the text is short. An index page
  on the home site and the blog opens with a small mono title (`PageHero`) and
  one short sentence, then the content.
- A row in the list of posts is a small cover, title, category, date. The cover
  is the post's own; art drawn from its slug fills in when there is none.
- A project shows its own logo on art in the colors of its own site.
- Blocks are for a few things of one kind, such as topics or notes. A block has
  a drawing, a name and a number or date. Keep 12px between them.
- Space inside a card comes from two steps: `tw.cardPad` (20px, 24px from `sm`)
  and `tw.cardPadSm` (16px) for list items, menus and cards half a phone wide.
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
  quotes the post a follow-up continues (`quote:`), under quote marks cut out
  of art. Text and code keep the 640px column. A table with three columns grows
  to 52rem, one with four or more to 70rem, so it does not scroll on a desktop.
  Pictures grow to 70rem but never past their own size.
- `apps/homelab`: always dark.
- `apps/burns`: a full-screen app that keeps its own look. No footer, no site links, no art.
- `apps/photos`, `apps/aesthetic`: the images are the page, so the gallery is
  wider than the column; lightboxes stay dark.
- `apps/cv`: Computer Modern for the document, Geist for the header and footer.
