# CLAUDE.md - Blog App

This file provides guidance to Claude Code when working with the blog application.

## Overview

Personal blog with MDX posts, KaTeX math rendering, and comment system.

- **Live**: https://blog.duyet.net | https://duyet-blog.pages.dev
- **Port**: 3000 (development)
- **Output**: Static SPA (`out/`)

## Development Commands

```bash
# From apps/blog or monorepo root
pnpm run dev          # Start dev server on port 3000
pnpm run build        # Build static export to 'out/'
pnpm run lint         # Run Biome linter
pnpm run check-types  # TypeScript type check
pnpm run test         # Run tests

# Deploy to Cloudflare Pages
pnpm run cf:deploy        # Preview deployment
pnpm run cf:deploy:prod   # Production deployment
```

## Architecture

### Tech Stack

- **Framework**: Vite + TanStack Router (SPA, file-based routing)
- **Content**: MDX posts with `next-mdx-remote-client`
- **Math**: KaTeX via `rehype-katex` + `remark-math`
- **Code**: `rehype-highlight` for syntax highlighting
- **Styling**: Tailwind CSS. `styles/dark.css` is the dark theme, for this app only
- **Package Manager**: pnpm

### Project Structure

```
apps/blog/
├── src/
│   ├── main.tsx            # SPA entry point
│   ├── router.tsx          # TanStack Router setup
│   ├── routeTree.gen.ts    # Auto-generated route tree (do not edit)
│   └── routes/
│       ├── __root.tsx      # Root layout (nav, theme, analytics)
│       ├── index.tsx       # Homepage (latest posts)
│       ├── $year/          # Year archive pages
│       ├── category/       # Category pages
│       ├── tag/            # Tag pages
│       ├── series/         # Series pages
│       ├── archives/       # Full archive
│       ├── about/          # About page
│       └── ai/             # AI-related posts section
├── _posts/                 # Markdown/MDX blog posts
├── components/
│   ├── blog/               # Blog-specific components
│   ├── post/               # Post rendering components
│   ├── layout/             # Layout components (Header, Footer)
│   ├── ui/                 # Generic UI components
│   └── MdxComponents.tsx   # MDX component overrides
├── designs/                # One folder per post with its own look
├── lib/
│   ├── mdx.ts              # MDX parsing and processing
│   ├── hooks/              # Custom React hooks
│   └── category-metadata.ts
└── index.html              # SPA entry HTML
```

## Key Patterns

### Static SPA

All content is generated at build time. No server-side rendering or API routes.

```typescript
// Posts are read from _posts/ at build time
// No dynamic routes that require server
```

### MDX Posts

Posts live in `_posts/` as `.md` or `.mdx` files with frontmatter:

```markdown
---
title: "Post Title"
date: "2025-01-15"
category: "Data Engineering"
tags: ["rust", "clickhouse"]
series: "series-name"
---
```

`ogImage: /media/...` (optional) uses a finished 1200x630 PNG as the social card
as is, instead of the generated one.

`design: <name>` (optional) gives the post its own header and CSS from
`designs/<name>/`. The build fails if the folder does not exist.

Two optional fields link posts together:

- `parent: /yyyy/mm/slug` nests a post under another one. The parent lists its
  children in order with `parts: [first, second]`.
- `quote: /yyyy/mm/slug` marks a follow-up. The follow-up quotes the
  `description` of the earlier post, in the listing and at the top of the page.
  The earlier post ends with a card that links to the follow-up. The build
  fails if the slug does not exist.

### Adding a New Post

1. Create file in `_posts/YYYY-MM-DD-slug.md`
2. Add required frontmatter fields
3. Write content in Markdown/MDX
4. Math: use `$inline$` or `$$block$$` KaTeX syntax
5. Code blocks get syntax highlighting automatically

### Environment Variables

```bash
# Cross-app navigation
NEXT_PUBLIC_DUYET_BLOG_URL=https://blog.duyet.net
NEXT_PUBLIC_DUYET_CV_URL=https://cv.duyet.net
NEXT_PUBLIC_DUYET_INSIGHTS_URL=https://insights.duyet.net

# Analytics
NEXT_PUBLIC_MEASUREMENT_ID=G-XXXXXXXXX
```

## Content Guidelines

- Posts in `_posts/` use kebab-case filenames: `2025-01-15-my-post.md`
- Categories and tags are defined per-post in frontmatter
- Series groups related posts together
- The `ai/` route shows AI-related posts filtered from the main feed

## Common Tasks

### Add a New Category

Edit `lib/category-metadata.ts` to add metadata for new category.

### Customize MDX Components

Edit `components/MdxComponents.tsx` to override how MDX elements render.

### Add a Component for One Post

Add `components/custom/<name>/index.tsx` and put `<div data-component="<name>">fallback</div>`
in the post. See `components/MDX_GUIDE.md`.

### Give One Post Its Own Design

Add `designs/<name>/index.tsx` (optional `Header` export) and `style.css`, then
set `design: <name>` in the post. See `components/MDX_GUIDE.md`. Do not add rules
for one post to `styles/post-reader.css`.

### RSS Feed

Auto-generated at `/feed` from all posts. No manual updates needed.

## Build Notes

- Vite builds a static SPA to `out/` directory
- Images are served unoptimized (static SPA, no image optimization server)
- Env vars are prefixed with `VITE_` for client access

## Troubleshooting

### Build fails with MDX error

Check frontmatter is valid YAML and MDX syntax is correct in the post file.

### KaTeX not rendering

Ensure `remark-math` and `rehype-katex` are in the MDX processor chain (see `lib/mdx.ts`).

### Missing posts in build

Verify file is in `_posts/` with correct `.md` or `.mdx` extension and required frontmatter.
