---
title: AnyRouter, 3 months after launch
date: 2026-11-08
author: Duyet
category: AI
tags:
  - AI
  - LLM
  - Agents
slug: /2026/11/anyrouter-3-months
thumbnail: /media/2026/07/anyrouter/anyrouter-intro.png
description: "Three months after launch, AnyRouter is the foundation other products run on: 15k valid users, 1.3M requests and 65B tokens in the last 30 days — and an agent runs most of it, with me on the sidelines giving optional direction."
---

Three months after [I launched AnyRouter](/2026/07/anyrouter/), the numbers are in: **15k valid users, 1.3M requests and 65B tokens in the last 30 days**. What makes it more interesting to me is not the numbers. It's that an agent runs most of it. I give optional direction from time to time. That's the whole job description.

This is the follow-up I owed you, because the interesting question is no longer "can an agent write the code" — it's whether an agent can actually run the thing.

<!-- TODO: screenshot: dashboard — 1.3M requests / 65B tokens, last 30 days -->

# AnyRouter is the foundation, not the product

The original post said this is the foundation and there was a lot I wanted to build on top of it. Three months later, that's what happened.

[AI;DR](https://aidr.today) — the ranked AI news digest — runs on AnyRouter. Every story it picks, scores and summarizes is an LLM call through the gateway, plus the decision API (`anyrouter/decision`, TypeSafe's Jev) for ranking. The news-to-video pipeline and the new-model hunting are AnyRouter customers too. Products on top of the gateway get cheaper, more reliable and more boring every month, because every fix to the foundation lands in all of them at once.

That's the bet from the first post: **a router of routers, plus a foundation for everything else I build.** It held.

<!-- TODO: screenshot: AI;DR (aidr.today) home, with a note that the digest calls route through AnyRouter -->

# The loop that actually runs it

Everything is on one loop: **implement → deploy → test → found issue → fix → note → learn**. The bot building anyrouter.dev landed ~5K commits so far and shipped 753 deploys. I don't remember most of them. That's the point.

The loop has engineers' guards, not vibes:

- A **self-heal** lane every few hours turns production errors into one GitHub issue per fingerprint (never one per symptom), dedupes against known noise, opens at most two fix lanes, and never deploys.
- An **error-spike root-cause** lane groups spikes by error class + upstream + first-seen deploy, keeps one canonical issue and closes duplicates.
- A **merge guard** for anything billing, auth, routing or migrations — those always get an independent reviewer. The agent can't touch money paths alone. This is my rule, not its suggestion.
- A **weekly self-improve** lane reads the last 7 days of fix-requests and proposes changes to its own operating system — prompt templates, review checklists, desk cadence — as one PR. The reviewer decides; the lane never merges its own PR.
- A **health sweep** lane fixes mechanical perf issues (serial awaits, N+1, missing indexes) one recipe at a time, each as its own commit.
- A **morning-summary** Telegram digest tells me what the overnight team did, which bugs came in, and what's blocked on me.
- An **issue-hunt** lane files zero-context issues a cold agent can fix — prod impact first, corrections second, docs last.
- A **goal-watchdog** wakes parked or budget-limited goal sessions and keeps them going instead of stopping to ask me.

The prompt for code is automated too. It's not a hand-tuned prompt I wrote once and froze. The `po-tech-lead` template — the prompt every fix lane gets — is rewritten from failure evidence: repeated fix-request, missing rule in the prompt. The coding instructions are a build artifact that improves itself weekly. Ditto the review checklist (`pr-review-merge`): every gap that let a bad PR through becomes a line in the checklist.

<!-- TODO: screenshot: Telegram morning-summary message, or the self-improve PR that rewrote the prompt -->

# It broke a lot

I'm not going to pretend it was smooth. It was broken many times, and Cloudflare billing went **up and down** — sometimes scary fast.

A few war stories, all public in the repo:

- **100% log sampling on every Worker.** Every inference and every page view — including vulnerability scanners hitting `/wp-login.php` — paid per-event logging. That became the dominant billed-events cost. Fixed with head sampling (API 0.5, web 0.2).
- **Bot scans burning full SSR CPU** on 404s. Now short-circuited before routing, static 404, zero Worker invocations.
- **The AI Gateway spend limit blocks all upstreams at once.** When the cap hit, it wasn't "one provider degraded", it was everything down — every BYOK and platform upstream behind it. Spend caps are a blast-radius decision, not a safety switch.
- **KV write caps.** The durable fix was paying for Workers Paid and re-architecting the hot path (batching, fewer reads), not adding retries.
- **Deploys reset in-flight Workflow instances.** Deploy cadence is not free either.

Every incident ends the same way: fix it, then **take note and learn**. The note becomes a kb rule, the rule becomes a check or a test colocated with the code, so the same class of incident can't come back quietly. That's why `docs/kb/` in the repo is as important as `src/` — it's the scar tissue, written down, and the agent reads it before touching anything.

On billing specifically: a daily **billable-usage monitor** polls Cloudflare's Billable Usage API, persists snapshots, computes deltas and pages Telegram on any non-zero ContractedCost. The projected monthly bill has a guard with a hard target. The bill still wobbles — it's a busy inference gateway — but it wobbles inside a fence now.

# The news reader

One of the weirder-looking lanes is the one that **reads the news**. AnyRouter has several automations that watch for new models, new providers and new tech — the model-hunt lane reads lists and feeds, dedupes candidates, tracks a persistent state per candidate (`new → dispatched → merged`, or rejected with a reason), and files what's worth a look. The benchmark-sync lane keeps measurements honest. New upstreams get smoke-tested, benchmarked, priced into the catalog, and either merged or rejected with a reason — automatically.

The world ships new models weekly. A human keeping a 370+ model catalog honest can't keep up — not me, certainly not on a hobby budget. The news reader keeps AnyRouter's catalog current without me paying attention.

<!-- TODO: screenshot: a model added to the catalog by the hunt lane, or the Telegram summary -->

# Finding issues, not waiting for them

Alerts tell you something is on fire. They don't tell you something is quietly wrong. The bot walks a **state graph** of the system — deploys, health, error spikes, catalog drift, smoke-test failures — to locate issues instead of reacting to one alert at a time. Four times a day it turns error spikes into root causes. The weekly pass hunts defects before they page anyone. Most of what gets fixed never reaches my Telegram at all, and that's the goal.

<!-- TODO: flesh out the state graph — what the nodes/edges are, and one example issue it found that an alert would have missed -->

# What I actually do

Honest answer: optional direction from time to time. I approve money, auth, routing and migration changes. I pick what to build next — product taste is mine — and occasionally I say "no" to something the agent is very excited about. Everything else — triage, implementation, tests, deploys, monitoring, incident response, catalog upkeep, prompt tuning — runs without me.

It still breaks. It broke this week, it will break next week. The difference now is the blast radius is smaller each time, because every break becomes a rule, and rules are enforced by something that never gets tired.

# Can an agent run a product without a human?

Almost. The loop closes without me: implement, deploy, test, found issue, fix, note, learn — 753 deploys in, that part is boring now, which is exactly what you want from infrastructure. What doesn't close without me: deciding what AnyRouter *is*, signing for money, and judgement calls where "correct" and "right for the users" disagree.

I set out to build a router of routers. Three months and 65B tokens later, AnyRouter is closer to the thing I actually wanted: proof that a one-person company can run real products on agent labor, if you build the guards first and let the agents take it from there.

Try it: [anyrouter.dev](https://anyrouter.dev/?utm_source=blog&utm_medium=post&ref=blog) · the AI;DR digest it powers: [aidr.today](https://aidr.today) · feedback is very welcome.
