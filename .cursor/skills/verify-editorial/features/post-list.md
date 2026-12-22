# Post list

The blog index is a simple list: a small mono title, a category filter, the newest post with a large cover, then rows by year. Each row has the post's own cover, or art drawn from its slug.

## Sub-features

- `heading` is the word “blog” with “Notes, mostly on data & agents” under it.
- `latest` is the section with `id="latest"`. Each row has a title, a category and a date.
- Child posts sit under their parent. A follow-up links to the post it continues.

## How to get to it (user POV)

- Open `https://blog.duyet.net/` or local `http://127.0.0.1:3000/`.
- Tailscale Serve blog HTTPS port if using the tailnet.

## Driving it with verify-editorial

Preconditions:

- The blog, live or prerendered, is answering `BLOG_URL` (default `http://127.0.0.1:3000`).

- **HTML.** `.cursor/skills/verify-editorial/bin/verify-editorial drive post-list`. JSON `ok: true`, `status: 200`, `hasHeading` and `hasCovers` true.

## Gotchas

- Production identity still needs `verify-blog drive homepage` after a Pages build.
