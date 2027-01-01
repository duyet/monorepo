# @duyet/art

Pictures drawn by code, for blog posts without one of their own: engraved plates up to 2026, painted scenes for posts from 2027 on. They are drawn at build time by `apps/blog/scripts/generate-covers.ts`; nothing here ships to the browser.

- The drawings come from [`@duyet/art-engine`](https://github.com/duyet/art-engine), pinned to a commit in `package.json`. Change them there, then move the pin.
- `node/posts.ts` picks the plate or painting of each post, from the words of its slug. A post never changes when a newer one is added.
- `node/render.ts` draws a plate, and the share card with one.
- `node/canvas.ts` is the small part of a 2D canvas that plates use, so no native canvas library is needed.
- `fonts/` has Geist and Instrument Serif, both under the SIL Open Font License.

The share cards of the apps (`apps/*/public/og.png`) are painted by the same engine, in `packages/config/src/site-card.ts`. Each site has a scene about what it does.

After a change to the drawings, raise `PLATES_VERSION` in `generate-covers.ts`.
