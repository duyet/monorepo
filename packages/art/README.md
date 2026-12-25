# @duyet/art

Plates: engraved pictures drawn by code, for blog posts without a picture of their own. They are drawn at build time by `apps/blog/scripts/generate-covers.ts`; nothing here ships to the browser.

- The drawings come from [`@duyet/art-engine`](https://github.com/duyet/art-engine), pinned to a commit in `package.json`. Change them there, then move the pin.
- `node/posts.ts` picks the plate of each post. A post never changes when a newer one is added.
- `node/render.ts` draws a plate, and the share card with one.
- `node/canvas.ts` is the small part of a 2D canvas that plates use, so no native canvas library is needed.
- `fonts/` has Geist and Instrument Serif, both under the SIL Open Font License.

After a change to the drawings, raise `PLATES_VERSION` in `generate-covers.ts`.
