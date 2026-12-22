# Featured hero

The blog index shows a featured post beside the “Notes, mostly on data & agents” heading: cover image, title and excerpt. The whole block is one link.

## Sub-features

- `hero-heading` is the display title on `/`.
- `featured-card` is `data-slot="featured-post"` with `object-cover` media.

## How to get to it (user POV)

- Open `https://blog.duyet.net/` or local `http://127.0.0.1:3000/`.
- Tailscale Serve blog HTTPS port if using the tailnet.

## Driving it with verify-editorial

Preconditions:

- Blog Vite is answering `BLOG_URL` (default `http://127.0.0.1:3000`).

- **HTML.** `.cursor/skills/verify-editorial/bin/verify-editorial drive featured-hero`. JSON `ok: true`, `status: 200`, `hasHeading` and `hasFeatured` true.
- **Cover.** Source of `apps/blog/components/home/FeaturedPost.tsx` contains `object-cover`.

## Gotchas

- `components/post/FeaturedPost.tsx` is a different overlay card. The index uses `components/home/FeaturedPost.tsx`.
- Production identity still needs `verify-blog drive homepage` after a Pages build.
