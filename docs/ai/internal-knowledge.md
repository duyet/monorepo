# Internal Knowledge

This repository is the pnpm/Turborepo monorepo for duyet.net public apps, shared packages, data sync jobs, and Cloudflare Pages/Workers deploys.

GitHub repo metadata (description + topics) must match the current stack. When migrating frameworks, update both in the same change: description should name TanStack Start, Cloudflare Workers/Pages, and Rust/WASM; topics should include `tanstack-start`, `cloudflare-workers`, `cloudflare-pages`, `vite`, `wasm`, `rust`, `blog`, `duyet`, `monorepo` (and drop stale ones such as `nextjs`). `gh repo edit` / the GitHub settings UI is required — topics are not stored in-repo.

## Working Rules

- Read `CLAUDE.md` and this file before making non-trivial changes.
- **`main` requires signed commits, and that gate is not a status check**: it never turns a check red, so a PR blocked by an unusable signature looks identical in the PR list to one blocked by a failing check, and `gh pr view` reports only `mergeable_state=blocked`. Check the head in one command — `gh api repos/duyet/monorepo/commits/<sha> --jq .commit.verification`, where `verified` must be `true` (`unknown_key` means signed with a key GitHub does not know, `unsigned` means no signature at all). Use key `B27227A26F2C9907` and confirm locally with `git commit --show-signature` / `git log --show-signature -1` before pushing; when `user.signingkey` may not be in effect, pass it explicitly as `-SB27227A26F2C9907` (attached, no space — `-S <keyid>` makes git read the key id as a pathspec), and `--no-verify` skips hooks only, so it never caused a bad signature.
- Use semantic commit messages. Prefer a scope from `.commitlintrc.js` when one exists.
- Keep changes surgical. Do not reformat or refactor unrelated code.
- Preserve existing UX and public routes unless the request explicitly changes them.
- Use pnpm commands from the relevant package or app directory. Check the local `package.json` before assuming a script exists.
- Verify with the narrowest useful command first, then broaden only when needed.
- If a linked worktree reports `Operation not permitted` under `.git/worktrees/...`, use the canonical checkout after `git status --short --branch`; stage only touched paths so unrelated local edits stay out of commits.
- Public marketing/content routes stay **fully static**: HTML is produced at build/prerender time. Do not add runtime-required data fetches to those routes. Chat widgets may hydrate, but they must not turn the host page into a client-only shell.
- Shared chrome lives in `packages/components/site-header/` as small units (`AppSwitcher`, `GlobalNav`, `LocalNav`, `MobileNav`, `ThemeButton`) composed by `SiteHeader`. Do not grow `SiteHeader.tsx` back into a 800-line file.
- **UI styling:** layout and chrome use **Tailwind classes in TSX**. Shared editorial strings live in `packages/components/editorial/tw.ts` (home/blog re-export as `lib/tw`). Do not add new CSS selectors (`.home-*`, `.rd-*`, `.site-header-*`) for layout. CSS files keep **tokens only**: `:root` is light; **`.dark` is the only theme override**; no `.light` class and do not toggle `html.light`.
- **One CSS graph per app:** the app stylesheet `@import "@duyet/components/styles.css"` once. That file holds the whole theme (`--rd-*`, the shadcn names mapped onto it, and the background art). Do not redefine those tokens in an app. `__root` imports that one app file — never a second `@import "tailwindcss"` or a second `styles.css` from JS. Fonts go in `<link>` (`duyetFontHeadLinks()`), not `@import url(...)` in CSS.
- **First paint:** default theme is **light**. Dark only if `localStorage.theme === "dark"`. Header/footer are not wrapped in `ClerkAuthProvider` (Clerk remounts children). App roots import chrome from **deep paths** (`site-header/SiteHeader`, `SiteFooter`, `ThemeProvider`), not the `@duyet/components` barrel. `html { scrollbar-gutter: stable }`. Brand mark/favicons come from `packages/components/brand/` (`DuyetLogo`, `duyetFaviconHeadLinks`).
- UI primitives come from **latest shadcn/ui** under `packages/components/ui/` (registry style `new-york-v4`). Chat conversations use the official June 2026 set: `MessageScroller`, `Message`, `Bubble`, `Attachment`, `Marker`. Compose them via `ChatTranscript` / `ChatMessageList` in `packages/components/chat/`. Do not invent a parallel chat kit.
- Ignore generated Next dumps: `.next/`, `out/`, `next-env.d.ts`. Do not commit `apps/agents/` scratch or leftover agent worktrees.
- Secret scanning: `.gitleaks.toml` (custom AnyRouter `sk-ar-v1-` prefix). CI workflow `gitleaks.yml` scans the working tree with `--no-git` so historical leaks do not fail the gate. Do not rewrite git history for leaked keys; rotate the live credentials instead. Distinct from `.deepsec/` (SAST).
- Clerk pin: keep `pnpm.overrides["@clerk/shared"]` on a **3.x** version (currently 3.48.0; Renovate `allowedVersions: "<4"`) while apps still depend on `@clerk/clerk-react` 5.x / `@clerk/backend` 2.x. Those packages declare `@clerk/shared ^3.47`. A v4 override makes Vite/rolldown fail with `MISSING_EXPORT` for `ClientContext` / `OrganizationProvider` / `SessionContext` / `UserContext` and takes down `apps/blog` Pages deploys. Do not bump shared to v4 until those apps move to `@clerk/react` 6.x.
  - Do not copy a specific patch version from this note into `package.json` — it is a snapshot and Renovate bumps it weekly. The constraint is the `<4` ceiling; the exact patch is not load-bearing.

## Herdr (isolated coding agents)

When this session has `HERDR_ENV=1` and the user asks for a Herdr worktree / parallel agent:

1. Do **not** run bare `herdr` (that attaches the TUI). Use `herdr worktree`, `herdr agent`, or `herdr --skill`.
2. `herdr worktree create` only creates a git worktree + **shell** pane. It does **not** start a coding agent.
3. Required follow-up — parse `.result.root_pane.pane_id`, then start and prompt:

```bash
CREATE=$(herdr worktree create --cwd "$PWD" --branch feat/<name> --base origin/main --no-focus)
PANE=$(printf '%s' "$CREATE" | jq -r '.result.root_pane.pane_id')
herdr agent start feat-<short> --kind cursor --pane "$PANE"
herdr agent prompt feat-<short> "<full task spec>" --wait --timeout 600000
```

4. Agent names: `[a-z][a-z0-9_-]{0,31}`, unique among live agents. Prefer `--kind` matching the user’s agent (Cursor → `cursor`, Grok → `grok`, etc.).
5. Herdr 0.8 `agent start` works (`agent_started` / `interactive_ready`). Stopping after `worktree create` is the idle-shell failure mode, not a Herdr regression.

## Tailscale Serve (local Vite remote access)

When the user asks for Tailscale / tailnet / remote access to a local Vite app:

1. Bind Vite `server.host` to `0.0.0.0`. Put `.ts.net` and the node MagicDNS name (`tailscale status`) in `allowedHosts`.
2. Do **not** run `tailscale serve reset` (wipes other proxies). Do **not** enable Funnel unless they ask for the public internet.
3. `tailscale serve --bg --https=<httpsPort> --yes <vitePort>` on a free HTTPS port. Home is typically `3443 → 3001`, blog `3444 → 3000`.
4. Give them the URL from `tailscale serve status` (`https://<magicdns>:<httpsPort>/`).

## Static rendering

- `apps/blog`, `apps/home`, `apps/cv`, `apps/insights`, `apps/photos`, `apps/kb`, `apps/llm-timeline`, `apps/ai-percentage`, `apps/burns`, `apps/homelab`, `apps/x-algo`, `apps/tip` emit static HTML for public pages at build time (Vite/TanStack prerender or Pages output).
- `apps/agent-ui` is a signed-in chat surface at `https://agents.duyet.net`. Its `index.html` must still contain a prerendered chat shell (`Ask Duyet anything.`). Conversation rows use shared shadcn chat primitives; Clerk/auth and streaming stay client-only.
- `apps/insights` is static HTML plus calls to `apps/api`. Do not use TanStack Start server functions for runtime data loading.

### Stale app-level `node_modules` silently break prerender

- `.npmrc` uses `node-linker=hoisted`, so pnpm keeps every dependency in the root `node_modules` and `apps/*/node_modules` should hold workspace links only. A previous `bun install` left `apps/*/node_modules/@tanstack/*` symlinks into `node_modules/.bun/@tanstack+<pkg>@<old>`, and Node resolves those first.
- Symptom: `apps/blog` build prints `Prerendered 0 pages` and exits **0** (`prerender.failOnError: false` hides it), every route 500s with `TypeError: object is not iterable` at `handleServerRoutes`, and the deployed site 404s or shows the React error boundary. The live mismatch was `@tanstack/react-router@1.168.1` shadowing the pinned `1.170.38` (missing `router.getMatchedRoutes`).
- Fix: `rm -rf apps/*/node_modules packages/*/node_modules && pnpm install`, then confirm with `node -e "console.log(require.resolve('@tanstack/react-router/package.json',{paths:['./apps/blog']}))"` and check the build log for `Prerendered N pages` with `N > 0`.
- Guard rail: exact `@tanstack/*` pins in app manifests must match `pnpm.overrides` in the root `package.json`, otherwise `pnpm install --frozen-lockfile` fails in CI with `ERR_PNPM_OUTDATED_LOCKFILE`.

## Root Commands

- `pnpm run build` builds all apps and packages through Turbo.
- `pnpm run dev` starts workspace development servers through Turbo.
- `pnpm run lint` runs Biome linting.
- `pnpm run fmt` formats TypeScript, TSX, and Markdown through Biome.
- `pnpm run test` runs Turbo tests.
- `pnpm run config` runs workspace config tasks, including app secret syncs where defined.
- `pnpm run deploy` builds deployable apps, then runs workspace config.
- `pnpm run cf:deploy` deploys changed Cloudflare Pages apps (same discovery as CI).
- `pnpm run cf:deploy:prod` runs production Cloudflare deploy tasks through Turbo.
- `pnpm run cf:deploy -- --force` bypasses git-based change detection and rebuilds all requested Cloudflare Pages apps.
- `pnpm run wasm:build` builds **cdylib** crates to WASM via `scripts/wasm-build.ts` + `wasm-pack`. Binary crates (`duyet`, `duyet-cli`) are excluded. `duyet` depends on `rustls` → `ring` → `getrandom 0.2`, which `compile_error!`s on `wasm32-unknown-unknown` without the `js` feature. Do not enable that feature workspace-wide; the CLI is not a WASM target. A workspace-wide `cargo build --target wasm32-unknown-unknown` is what broke blog Pages CI after #1450.
- `pnpm run wasm:build:release` is the same graph with optimizations. Pages CI (`cf-deploy.yml`, `cf-deploy-preview.yml`) runs this before every app build.
- `pnpm run wasm:test` runs `cargo test` across the Rust workspace.
- `pnpm run wasm:clippy` lints Rust code.
- `pnpm run bench:wasm` benchmarks TS vs WASM for all modules.

## Apps

- `apps/home`: homepage for `https://duyet.net`, deployed to Cloudflare Pages. Hosts the `duyet` CLI installers at `/install.sh` (POSIX, macOS/Linux) and `/install.ps1` (PowerShell 5.1/7, Windows x64), plus channel manifests at `/cli/stable.json` and `/cli/beta.json`. duyet.net is the stable URL so Pages can cache them with `max-age=300` and so GitHub Releases "latest" is never used: three release components (root `v*`, `news-tab-v*`, `duyet-v*`) make "latest" the wrong artifact. Manifest JSON is filled by the dist pipeline (#1444); installers already consume that layout. `functions/_middleware.ts` markdown-negotiates only `/` and `/index.html`, so `text/x-shellscript` on `/install.sh` is safe.
- `apps/home` sitemap: `scripts/generate-sitemap.ts` sets each `<lastmod>` after the build from the last commit to that page's `PAGE_SOURCES` (search crawlers re-crawl on lastmod, so never use the build date). It needs full git history (`fetch-depth: 0` in `cf-deploy.yml`); a shallow clone keeps the committed dates. Add a new route to `PAGE_SOURCES`.
- `apps/blog`: statically prerendered Vite blog for `https://blog.duyet.net`, Auth0 auth, Vercel KV comments, Markdown posts with KaTeX.
- `apps/cv`: CV host for `https://cv.duyet.net`.
- `apps/insights`: analytics dashboard for `https://insights.duyet.net`, using Cloudflare Analytics, GitHub, PostHog, WakaTime, ClickHouse, and TanStack Start prerendering.
- `apps/photos`: photo gallery for `https://photos.duyet.net`. Unsplash stays a source. Owned files are resized locally and served from the `duyet` R2 bucket at `https://storage.duyet.net/photos/…` (`apps/photos/R2.md`, `pnpm --filter photos run r2:publish`). Cloudinary is only the import side, and only while `data/r2-photos.json` is empty.
- `apps/homelab`: homelab docs and resources for `https://homelab.duyet.net`.
- `apps/llm-timeline`: LLM release timeline for `https://llm-timeline.duyet.net`, with sync, RSS, sitemap, and llms.txt generation.
- `apps/agent-ui`: Cloudflare Pages chat UI for `https://agents.duyet.net`. Clerk auth, AI SDK `useChat`, `@duyet/components` `ChatTranscript` (MessageScroller / Message / Bubble / Attachment / Marker) against `apps/agent-api`.
- `apps/agent-api`: API-only Cloudflare Agents Worker. REST chat is `POST /api/v1/chat` with Clerk bearer auth or `AGENT_API_TOKEN`. The production hostname `agents-api.duyet.net` is bound in the Cloudflare dashboard; the `routes` block in `apps/agent-api/wrangler.toml` stays commented so `wrangler deploy` does not require Zone DNS edit permission.
- `apps/api`: Hono API on Cloudflare Workers for `https://api.duyet.net`.
  - `POST /api/contact` `{name, email, message}`: 8 KB body cap, 5 per IP per 10 min, `website` honeypot (non-empty is a silent 202), stored in D1 `SUBMISSIONS_DB` as `pending`, owner notified via the `NOTIFY_EMAIL` send_email binding.
  - `POST /api/jd` `{company?, note?, text | url}`: 40 KB envelope cap with `text` <= 32 KB or an https `url`, same 5-per-IP-per-10-min limit, honeypot, `SUBMISSIONS_DB` row, and `NOTIFY_EMAIL` notification.
  - `POST /api/comments` `{post, author, email?, body}`: 8 KB cap, `post` must match a slug in `blog.duyet.net/posts-data.json` (cached 1 h, unknown slug is 404), same limit, honeypot, `SUBMISSIONS_DB` row, and `NOTIFY_EMAIL` notification.
- `apps/ai-percentage`: AI-written-code dashboard for `https://ai-percentage.duyet.net`; data comes from `apps/data-sync`.
- `apps/data-sync`: operational CLI for ClickHouse analytics/activity syncs and migrations.
- `apps/agent-assistant`: Vite-powered TanStack Start application with assistant-ui + LangGraph serving as a local agent interface. Deployed directly serverless on Cloudflare Workers/Pages (`duyet-agent-assistant`) for `https://agent-assistant.duyet.net` utilizing a native Cloudflare Durable Object (`ThreadStateDO`) backed by SQLite for checkpoint persistence.
- `apps/kb`: static TanStack Start knowledge base for `https://kb.duyet.net`, bundling `content/**/*.md` at build time and generating `llms.txt`, `llms-full.txt`, `sitemap.xml`, `robots.txt`, and raw `public/k/*.md` article endpoints.
- `apps/burns`: Vite/Cloudflare Pages dashboard (`duyet-burns`) that prerenders Claude Code usage stats. `build` runs `scripts/fetch-burns-data.ts`, which pulls `ccusage` data from MotherDuck (`MOTHERDUCK_TOKEN`); a daily cron refreshes it. Preview CI uses the GitHub `staging` environment secret (synced from local `.env.local`). If the token is missing, preview/local builds keep committed `public/token-data.json`; main/cron/manual deploys still require the token.
- `apps/x-algo`: static TanStack Start explainer for the open-sourced X For You ranking weights at `https://x-algo.duyet.net`. Numbers live in `src/lib/scoring.ts` and must match `xai-org/x-algorithm` `home-mixer/params/param.rs`.
- `apps/tip`: Ko-fi tip page on Cloudflare Pages for `https://tip.duyet.net` (Pages project `duyet-tip`). A single centered section embeds the official Ko-fi widget; widget URL lives in `src/lib/site.ts`. Keep the shared `SiteHeader`/`SiteFooter` chrome and the prerendered static HTML.
- `apps/paid-api`: standalone x402 USDC-gated chat Worker for `https://paid.duyet.net` (`duyet-paid-api`). Payment replaces auth; see `apps/paid-api/README.md`.
- `apps/news-redirect`: tiny Worker (`duyet-news`) on `news.duyet.net`. Path+query-preserving 301/308 to `https://aidr.today` (maps `/news-tab.zip` → `/aidr.zip`). Not the news product.

## Shared Packages

- `packages/art`: plates, the build-time pictures of blog posts, drawn by the pinned `github:duyet/art-engine`.
- `packages/components`: shared React chrome (`site-header/`), shadcn `ui/` primitives, and official chat components (`chat/`).
- `packages/libs`: shared utility functions.
- `packages/interfaces`: shared TypeScript interfaces.
- `packages/config`: shared app, API, and UI config.
- `packages/tailwind-config`: shared Tailwind config.
- `packages/tsconfig`: shared TypeScript config.
- Type checking runs through `tsrs --noEmit` (Rust port of the TS 7 checker, pinned exactly in the root `package.json`). `typescript` stays installed because Vite, vitest, and editors load its JS API.
- `packages/profile` and `packages/urls`: shared profile and URL metadata.

## Deployment Notes

- Cloudflare Pages production deploys happen on pushes to `main`; PRs receive preview deploys.
- Production is GitHub `main`, not this checkout. Local `main` can sit many commits ahead of `origin/main`. A local `cf:deploy --prod` from that checkout publishes those commits, and the next push to GitHub `main` rebuilds the older tree and rolls the site back (this wiped the long "I don't read code anymore" post on 2026-10-01). `scripts/cf-deploy.ts` refuses `--prod` outside GitHub Actions unless `HEAD` is already on `origin/main` and `apps/` plus `packages/` are clean. Before merging any PR that triggers `cf-deploy.yml`, check `git log origin/main..HEAD -- apps packages`. Blog or app commits in that list are not in the deploy.
- Pages CI (`cf-deploy.yml`, `cf-deploy-preview.yml`) discovers deployable apps at runtime via `scripts/cf-pages-apps.ts`: any `apps/*` with `pages_build_output_dir` in `wrangler.toml` and a `cf:deploy:prod` script is included. Do not hardcode the app list in the workflow. New Pages apps (for example `kb`) deploy automatically when their tree or `packages/**` changes.
- A scheduled daily job (cron `0 8 * * *` in `.github/workflows/cf-deploy.yml`, after the WakaTime, Cloudflare, and PostHog collectors) rebuilds the data-baked Pages apps: `ai-percentage`, `burns`, `home`, `insights`, `llm-timeline`, and `photos`.
- Pages vs Worker topology, lockfile-based rebuilds, and the agent-ui ↔ agent-api race: [`docs/ai/deploy-topology.md`](deploy-topology.md).
- Deploy workflows run type checks, tests, and lint before deploy jobs.
- App-level `cf:deploy:prod` scripts are authoritative when present.
- `apps/agent-ui` deploys `dist/client` to the `duyet-agents` Pages project for `https://agents.duyet.net`.
- `apps/insights` deploys `dist/client` to the `duyet-insights` Pages project.
- `apps/api` uses Wrangler as a Worker, not a Pages app.
- `apps/agent-api` uses Wrangler as a Worker, not a Pages app.
- `apps/news-redirect` uses Wrangler as a Worker (`duyet-news` on `news.duyet.net`), not a Pages app.
- `apps/agent-assistant` compiles via Vite/TanStack Start into a unified Worker + Assets bundle and deploys to the `duyet-agent-assistant` project. Features an automated deployment processor (`deploy.ts`) that injects `ThreadStateDO` SQLite schemas and patches browser-incompatible `createRequire` and `import.meta.url` hooks in compiled server chunks.
- **Cloudflare Workers Cache** (`[cache] enabled = true`) is a **Workers-only** wrangler key — it is not valid in a Pages config (`pages_build_output_dir`). It is set on the three real Workers (`api`, `agent-api`, `agent-assistant`) as a safe no-op: they only cache responses with an explicit `Cache-Control: public`. The static **Pages** apps (`agent-ui`, `blog`, `cv`, `home`, `photos`, `insights`, `ai-percentage`, `homelab`, `burns`, `kb`, `llm-timeline`, `x-algo`, `tip`) do **not** get `[cache]`; their public cache policy lives in each app's `public/_headers` (zone cache + deploy purge). See [`docs/ai/workers-cache.md`](workers-cache.md) for the per-app matrix, TTL rationale, and how to extend.

## App-Specific Command Notes

- `apps/agent-ui`: `pnpm run dev` uses Vite on port 3008; local chat expects `apps/agent-api` on port 8788 unless `VITE_DUYET_AGENTS_API_URL` or `VITE_AGENT_API_URL` is set. Production chat uses the same-origin `/api/v1/chat` Pages Function proxy so browsers do not need to resolve `agents-api.duyet.net`.
- `apps/agent-api`: `pnpm run dev` uses Wrangler on port 8788; `pnpm run deploy` type-checks then deploys the Worker; `pnpm run cf:deploy:prod` loads production env files before deploy; `pnpm run config` syncs `AGENT_API_TOKEN` plus Clerk verification secrets.
- `apps/api`: `pnpm run dev` uses Wrangler; `pnpm run deploy` builds then runs `scripts/deploy.ts`. That helper omits `[[d1_databases]]` from the production config when `database_id` is not a UUID, so CI does not auto-provision D1 by name. After `wrangler d1 create duyet-api-submissions`, put the printed UUID in `apps/api/wrangler.toml` and the same deploy applies `SUBMISSIONS_DB` migrations remotely.
- `apps/cv`: `pnpm run preview` validates production output locally.
- `apps/data-sync`: use `pnpm run sync <name>`, `pnpm run sync:all`, `pnpm run migrate:*`, and `pnpm run cleanup:dry-run`.
- `apps/kb`: `pnpm run build` runs the content prebuild and must preserve article `links` frontmatter in `public/k/*.md` for knowledge-graph and LLM consumers.
- `apps/llm-timeline`: use `pnpm run sync`, `pnpm run sync:dry`, `pnpm run rss`, `pnpm run llms-txt`, and `pnpm run sitemap` for content generation. Every production deploy runs `sync` first, so the site is newer than the committed `lib/data.ts`, which is only the copy for local and preview builds. To refresh the site by hand: `gh workflow run cf-deploy.yml --ref main -f app=llm-timeline`.
- `apps/ai-percentage`: refresh data through `apps/data-sync` with `pnpm run sync ai-code-percentage`.

## Rust/WASM Modules

Rust crates in `crates/` serve two purposes:
- **Build-time**: Native CLI binary (`duyet-cli`) for data sync and prerender
- **Runtime**: WASM modules for browser/CF Workers (diff, exif, utils, markdown)

Two binaries share the `duyet` name and must not be confused. `duyet-cli` (`crates/cli`) is the build-time JSON stdin/stdout tool consumed by `callCli()`; it is unchanged by the CLI program. `duyet` (`crates/duyet`) is the user-facing CLI for readers and agents from epic #1440: clap command tree, `--json` envelope `{"ok","schema","data"|"error"}`, exit codes 0/1/2/3/4/5/6/10 in one `ExitCode` enum, TOML config with no secrets under the OS config dir, `doctor`, completions, man pages, generated `crates/duyet/docs/reference.md`, write commands `contact` / `jd submit` / `comment` (confirm-before-send, `--yes` to skip), `update` (#1447), and `duyet chat` which posts to `agents-api.duyet.net` `POST /api/v1/chat` with a keychain or `DUYET_AGENT_TOKEN` bearer. Contracts live in `crates/duyet/README.md`; drive it with `.cursor/skills/verify-duyet-cli/SKILL.md`. `Cargo.lock` is committed because `duyet` ships as a binary; `test.yml` caches on it.

### `duyet` CLI dist releases (#1444)

`dist` (cargo-dist 0.32.x) ships only package `duyet` (`dist-workspace.toml`, `packages = ["duyet"]`). Workflow `.github/workflows/release-duyet.yml` runs on tags matching `duyet*` + semver (`tag-namespace = "duyet"`). Root `vX.Y.Z` and `news-tab-v*` never build binaries.

Stable: merge the release-please PR for `crates/duyet` (humans merge; never auto-merge). Tag is `duyet-vX.Y.Z`. Beta: Actions → **Cut duyet beta** (`cut-duyet-beta.yml`) pushes `duyet-vX.Y.Z-beta.N`; dist marks the GitHub Release prerelease.

Release assets (consumed by #1446 installers and #1447 `duyet update`):

- `https://github.com/duyet/monorepo/releases/download/duyet-vX.Y.Z/duyet-<triple>.tar.xz` (Windows: `.zip`)
- `duyet-installer.sh` / `duyet-installer.ps1` (dist-generated; thin wrappers at duyet.net are #1446)
- `SHA256SUMS`, `SHA256SUMS.minisig`, `dist-manifest.json`
- GitHub artifact attestations (`gh attestation verify <archive> --repo duyet/monorepo`)

Channel manifests (Pages via `apps/home`):

- `https://duyet.net/cli/stable.json` / `beta.json` — `{schema,version,tag,published_at,targets.{triple:{url,sha256,size}}}`
- `https://duyet.net/cli/minisign.pub` — same key the binary embeds via `include_str!("../minisign.pub")`

Post-announce job `.github/workflows/duyet-sign-channel.yml` writes SHA256SUMS, minisigns it, and opens a PR to `master` with the channel JSON (branch protection blocks direct push). Repo secret **`MINISIGN_SECRET_KEY`**: unencrypted minisign secret matching the committed public key. If unset, the release still publishes archives/attestations; `.minisig` is skipped.

`duyet update` (P5 / #1447) reads those channel manifests, verifies `SHA256SUMS` with minisign (`minisign-verify`, embedded `crates/duyet/minisign.pub` / `duyet::MINISIGN_PUB`, overridable via `DUYET_MINISIGN_PUB` in tests), then the archive SHA256, unpacks into `<install_dir>/staging/`, and swaps. Unix: `duyet` → `duyet.prev` then new → `duyet`. Windows: running `duyet.exe` → `duyet.prev.exe`; a leftover `duyet.prev.old.exe` is deleted on the next start. `versions.json` stores `current`, `previous`, `channel`, `installed_at`. `--rollback` is idempotent. `--channel` is written to config. Opt out of the once-per-24h TTY background check with `update.check = false` or `DUYET_NO_UPDATE_CHECK=1`. Self-update only for binaries in `~/.duyet/bin` or `%LOCALAPPDATA%\duyet\bin`; anything else prints the installer URL and exits 1. Does not update `duyet-cli`. Tests use a local fixture with `DUYET_CLI_BASE_URL` and `DUYET_MINISIGN_PUB`.

### Build & Test

- `pnpm run rust:build` — build native CLI binary (`target/release/duyet-cli`)
- `pnpm run wasm:build` — build cdylib runtime crates to WASM (`-p` each crate with `crate-type` cdylib; never `--workspace`)
- `pnpm run wasm:test` — `cargo test` across workspace
- `pnpm run wasm:clippy` — clippy wasm32 for the workspace except `duyet` and `duyet-cli`
- `pnpm run bench:wasm` — run TS vs WASM benchmarks

### Crates

| Crate | Mode | Function | Consumer |
|-------|------|----------|----------|
| `crates/cli/` | Build | Unified CLI: `csv`, `normalize`, `dedup`, `markdown` subcommands | JS wrappers via `callCli()` |
| `crates/duyet/` | User CLI | `duyet` binary: `version`, `config`, `doctor`, `completions`, `docs`, `contact`/`jd`/`comment`, `update`; content/chat stubbed until #1443/#1445 | Readers and agents (released in #1444/#1446) |
| `crates/markdown/` | Both | `markdown_to_html(input) -> String` | WASM for per-page, CLI for batch |
| `crates/csv-parser/` | Build | `parse_csv(input) -> String` | `apps/llm-timeline/lib/csv.ts` |
| `crates/normalizers/` | Build | 8 normalize functions | `apps/llm-timeline/lib/normalizers.ts` |
| `crates/dedup/` | Build | `merge_all_sources(input) -> String` | `apps/llm-timeline/lib/deduplicator.ts` |
| `crates/exif/` | Runtime | `extract_exif(data: &[u8]) -> String` | `apps/photos/lib/exifExtractor.ts` |
| `crates/diff/` | Runtime | `diff_text`, `align_blocks` | currently no app consumer after the agents UI removal |
| `crates/utils/` | Runtime | `escape_reg_exp`, `slugify` | `packages/libs/string.ts` |

### Native CLI Protocol

The `duyet-cli` binary reads JSON from stdin, writes JSON to stdout:

```bash
echo '{"input":"a,b\\n1,2"}' | duyet-cli csv
# {"ok":true,"data":[["a","b"],["1","2"]]}

echo '{"input":[{"fn":"normalize_date","args":["Q1 2024"]}]}' | duyet-cli normalize
# {"ok":true,"data":["2024-01-01"]}
```

JS wrapper: `import { callCli } from "@duyet/libs/native-cli"`

### WASM Initialization Pattern (runtime modules)

WASM modules require `initSync()` before use. In Node/Bun:

```ts
import { initSync, extract_exif } from "@duyet/wasm/pkg/exif/exif.js"
import { readFileSync } from "node:fs"

const wasmPath = new URL("exif_bg.wasm", import.meta.url)
initSync({ module: readFileSync(new URL(wasmPath).pathname) })
```

In browser/CF Workers, use the default async export instead of `initSync`.

Type declarations for WASM modules are in `packages/wasm/types.d.ts` (committed to git, since `pkg/` is gitignored).

### WASM Initialization Pattern

WASM modules require `initSync()` before use. In Node/Bun:

```ts
import { initSync, normalize_date } from "@duyet/wasm/pkg/normalizers/normalizers.js"
import { readFileSync } from "node:fs"

const wasmPath = new URL("normalizers_bg.wasm", import.meta.url)
initSync({ module: readFileSync(new URL(wasmPath).pathname) })
```

In browser/CF Workers, use the default async export instead of `initSync`.

### Benchmark Results (2026-05-01)

| Module | TS mean | WASM mean | Speedup | Verdict |
|--------|---------|-----------|---------|---------|
| markdown-to-html | 6.3ms | 0.08ms | **79x** | WASM wins — heavy compute |
| diff-text (line-level) | 0.11ms | 0.11ms | ~1x | Parity |
| string-utils | 0.14ms | 0.14ms | ~1x | Parity |
| exif-parse | 0.001ms | 0.001ms | ~1x | Parity |
| csv-parse | 0.08ms | 0.16ms | 0.5x | WASM slower → now uses native CLI |
| normalizers | 0.01ms | 0.04ms | 0.23x | WASM slower → now uses native CLI batch |
| dedup | 0.01ms | 0.04ms | 0.29x | WASM slower → now uses native CLI |

### Architecture Decision

**Rule**: WASM only outperforms TS when compute > JS↔WASM boundary cost (~30-40μs).

- **Native CLI** (build-time): csv, normalizers, dedup. No boundary cost. Batch mode for normalizers.
- **WASM** (runtime): markdown (79x win), diff, exif, utils. Used in browser/CF Workers.
- **Native binary markdown**: CLI provides batch mode for pre-generation, but per-page prerender keeps WASM (3900 spawns would be slower).

## Commit Scopes

`commitlint.config.js` extends `@commitlint/config-conventional` only. There is **no** `scope-enum` rule, so any scope (or none) is accepted as long as the type and subject follow Conventional Commits.

Prefer a scope from this informal list when one fits: `deps`, `post`, `blog`, `cv`, `home`, `insights`, `photos`, `travel`, `auth`, `ci`, `ui`, `rust`, `docs`, `lib`, `agents`, `llm-timeline`, `kb`, `burns`, `api`. Use no scope when none of those fit. This list is documentation, not an enforced allowlist.

## Documentation Direction

This file is the root internal knowledge base for AI agents. Keep `AGENTS.md` and root `CLAUDE.md` as short entrypoints. Move durable duplicated workflow details here as docs are rewritten.

For Claude Cowork / desktop-agent sessions (non-terminal use), see [`docs/ai/cowork-instructions.md`](cowork-instructions.md). For writing blog posts and notes in Duyet's voice, see [`docs/ai/writing-style.md`](writing-style.md).

## Public App UI Direction

This section is the source of truth for public-app UI. Root [`DESIGN.md`](../../DESIGN.md) is a shorter companion note for the same direction; if the two disagree, follow this section.

Since 2026-12 every public app shares one look, asked for by the owner: the calm of claude.dev and the Claude blog (art, simple layout, one simple font), in Duyet's own identity: a white page, black and white chrome, one compact column, almost no lines, and art in its real colors. Take the feel only, never their logos, mascot, fonts or copy. Keep Duyet content, routes, data loading, auth, keyboard behavior, and app-specific workflows intact. This replaces the earlier Slashy dark home and Websmith card directions.

### Design Tokens

- All tokens live in `packages/components/styles.css`: page `#ffffff`, ink `#0a0a0a`, fills `#f5f5f5` and `#ebebeb` (dark: page `#0a0a0a`, fills `#171717` and `#242424`). `.dark` is the only override. An app may add its own data colors (burns series, insights charts) but not page colors.
- Use `--rd-*` or the shadcn names (`bg-card`, `text-muted-foreground`, `border-border`). No hex, `neutral-*`, `gray-*` or `zinc-*` in TSX, except on dark overlays above photos.
- `accent` and `muted` are the shadcn **surface** colors. `--rd-accent` is the ink itself, so never put white text on it: use `var(--rd-bg)`.
- `--rd-border` and `--rd-line` are transparent. Separate with space, then with `--rd-surface`. A form field on the page background uses `--rd-border-2` (`border-input`), or it is invisible.
- Geist for everything, Geist Mono (`font-mono`) for labels, dates and numbers. In Tailwind v4 `font-[var(--font-mono)]` sets the weight, not the family.
- Radius tokens are `0`. `rounded-full` is for status dots and switches.
- Shared class strings are in `editorial/tw.ts`: `tw.pageTitle`, `tw.lead`, `tw.eyebrow`, `tw.secTitle`, `tw.row`. Use them before writing new title styles.

### Background Art

- All art is drawn in the browser by `packages/components/art/engine.js`: four families (`cells`, `dial`, `grain`, `collage`), 35 variants, 18 palettes, any seed. `palette` also takes an object with the colors. The same spec always gives the same picture. There are no image files to generate.
- `art/arts.ts` picks the pictures: `SITE_ARTS` (one per app, for the footer), `WORD_ARTS` (the word that opens a small app), `artAt(i)` for lists, `artFor(slug)` for a picture that stays with a post. `artFor` depends on the order of `COVERS`: adding a variant there changes every cover, and a test guards it.
- Post covers: `apps/blog/components/home/PostCover.tsx` shows the post's `thumbnail`, or `artFor(slug)` when it is missing or does not load. Lists use small copies in `public/covers/` that `scripts/generate-covers.ts` writes at build time.
- Blog posts without a `thumbnail` show a plate from `packages/art` (lists, post cover and share card), drawn at build time by `apps/blog/scripts/generate-covers.ts`. A `thumbnail` always wins. `artFor` is only the fallback for a picture that does not load. See `packages/art/README.md`.
- Project thumbnails: `apps/home/src/data/project-art.ts` pairs a logo from `apps/home/public/logos` with art in the project's own colors. A new entry in `apps` needs one there too; a test checks it. Rows and the home panel show ready pictures from `public/art/`, so they need no script. After a change to the art, run `CHROME=<path> pnpm run art:stills` in `apps/home` and commit the output.
- `art/ArtCanvas.tsx` has the components. `<ArtCanvas art look="picture|band|text" play="always|hover|never" zoom>`, `<WordArt word>`. They server-render an empty canvas on a flat color, then load `art/live.ts` (engine included) when the canvas comes near the viewport. `live.ts` draws one new picture per frame, stops off screen, draws one still for reduced motion, and rests longer after a slow frame.
- `WordArt` keeps the word as real text under the canvas, so it works for search engines and without scripts. It needs Geist 800, which `brand/fonts.ts` loads.
- `<Glyph name seed n>` is plain SVG and is in the prerendered HTML. Round every coordinate it prints: the server and the browser must agree.
- `SiteFooter` takes the `art` of the app (`dunes`, `library`, `garden`, `leaf`, `weather`, `loom`); dark mode always shows `night`.
- Project links in `SiteFooter` load their logo from `https://duyet.net/logos/`. An app with a Content-Security-Policy needs that host in `img-src`.
- Blog post media: `apps/blog/lib/post-media.ts` marks tables and image paragraphs in the post HTML, and "Wide content" in `apps/blog/styles/post-reader.css` sizes them.
- A media URL with no file answers with the HTML page and status 200, and the edge keeps that for 31 days, also after a deploy. When you bring back a missing file, give it a new name.

### Layout Pattern

- `SiteHeader` and `SiteFooter` on every app, content at `max-w-[var(--rd-maxw)] px-[var(--rd-pad)]`. Set that padding once per page.
- Left-aligned page header: title, one lead sentence, mono meta line (`editorial/PageHero`).
- One column of 640px at every width. Index pages open with `PageHero`, its title in small mono. Post lists are rows with a 72 by 48 cover; `<Blocks>` are for topics, notes and categories. Spread `block({ tone, span })` on the link itself; spans are sixths of the row. Long lists are rows (`editorial/Row` inside `tw.row`); `editorial/Split` stacks a section head on its rows.
- Keep section rhythm simple. Do not nest cards inside cards.
- For visual app showcases, use existing local screenshots/assets.

### Mobile Rules

- Test at a real mobile width around 390px and at tablet/laptop widths before finishing visual work.
- No horizontal overflow. Check `document.documentElement.scrollWidth - document.documentElement.clientWidth`.
- Clamp drawers, sheets, and side panels with `w-[min(360px,calc(100vw-2rem))]` or an equivalent max-width pattern.
- Long titles, locations, URLs, and metric labels need `min-w-0`, `break-words`, `truncate`, or hidden decorative dividers on small screens.
- Composer or sticky bottom controls must reserve matching scroll padding so content does not sit underneath them.

### App-Specific Notes

- `apps/home`: rows on the shared theme, with a drawn panel for the selected project. Keep the searchable apps directory, process steps, expertise and selected work.
- `apps/homelab`: forced dark theme.
- `apps/burns`: own CSS on the shared tokens. Its text color is `--soft-fg`, because `--muted` is a shared surface color.
- `apps/cv`: the document keeps Computer Modern. Header and footer use `font-sans`.
- `apps/agent-ui`: keep this a small signed-in chat surface for `agents.duyet.net`; it should call `apps/agent-api` and not duplicate agent logic.
- `apps/agent-api`: keep this surface API-only for `agents-api.duyet.net`. Preserve `/api/v1/chat`, `/agents/ChatAgent/:sessionId`, Clerk bearer auth, and `AGENT_API_TOKEN` support.
- `apps/blog`: post lists are rows grouped by year on archive, category and tag pages. Newsletter capture hydrates as a small Subscribe button in the post hero plus an inline `Get updates` block in the post footer (series / related / changelog) and on `/about#subscribe`, where the shared footer links. It POSTs to `https://aidr.today/api/subscribe` and must not turn the host page into a client-only shell.
- `apps/insights`: keep dashboard density. Use compact operational panels rather than a landing-page composition.
- `apps/insights`: architecture is static HTML frontend plus backend Worker API calls. Do not use TanStack Start server functions for runtime data loading; client-side data refreshes should call `apps/api` Worker endpoints.
- `apps/photos`: photo-first. Text metadata such as location must truncate or wrap safely.

## Agent Discovery and AI Readiness

The project implements several standards to enable AI agent discovery and capabilities natively:

### Discovery Endpoints (apps/home/public)
- `/auth.md`: Serves human-readable and machine-readable agent authentication instructions.
- `/.well-known/api-catalog`: Lists standard machine-readable links for APIs (status, description, and docs) conforming to RFC 9727.
- `/.well-known/oauth-protected-resource`: Configures resource server metadata (RFC 9728).
- `/.well-known/oauth-authorization-server` & `/.well-known/openid-configuration`: Serves authorization server metadata including the `agent_auth` block for auth.md onboarding.
- `/.well-known/mcp/server-card.json`: Exposes the MCP Server Card configuration for Model Context Protocol integration.
- `/.well-known/agent-skills/index.json`: Publishes the skills discovery index conforming to Agent Skills Discovery RFC v0.2.0.

### Features
- **Link Response Headers**: Served on the homepage (`/` and `/*.html`) pointing to `/.well-known/api-catalog` (rel="api-catalog") and `/auth.md` (rel="describedby").
- **Markdown Content Negotiation**: Served via Cloudflare Pages middleware (`apps/home/functions/_middleware.ts`) which intercepts requests with `Accept: text/markdown` and serves `/llms.txt` with correct MIME types and token estimates.
- **WebMCP**: Exposes browser-level actions to agents by registering `search_projects` and `navigate_to` via `navigator.modelContext.provideContext()` / `registerTool()` inside the React root layout (`apps/home/src/routes/__root.tsx`).

### Recommended DNS-AID Records
Add the following `HTTPS` / `SVCB` DNS records to Cloudflare DNS for DNS-based agent discovery:
- `_index._agents.duyet.net. 3600 IN HTTPS 1 . alpn="index" port=443 mandatory=alpn,port`
- `_a2a._agents.duyet.net. 3600 IN HTTPS 1 agents-api.duyet.net. alpn="a2a" port=443 mandatory=alpn,port`

