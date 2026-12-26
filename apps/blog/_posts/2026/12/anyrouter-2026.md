---
title: "AnyRouter 2026"
date: 2026-12-25
author: Duyet
category: AI
tags:
  - AI
  - LLM
  - Agents
slug: /2026/12/anyrouter-2026
thumbnail: /media/2026/12/anyrouter-2026/thumbnail-2026.png
ogImage: /media/2026/12/anyrouter-2026/og-2026.png
design: anyrouter-2026
description: "Eight months after anyrouter.dev opened, there are 20,646 sign-ups, a few apps around it, and agents still building it."
changelog:
  - date: "2026-12"
    note: "Original post"
---

<p class="ar26-dek">Eight months after anyrouter.dev opened, there are 20,646 sign-ups, a few apps around it, and agents still building it.</p>

Five months since [I was building anyrouter.dev](/2026/07/anyrouter/), 20K sign-ups, $1,600+ revenue. Very little, but a small success for trying to make a product that runs autonomously by agents, improves itself and gains some profit. AnyRouter was my idea of a foundation: a free pool of models that unifies everything, to build more things around it. Tokens will be the new resource, and with that it can build itself and keep improving, even without me.

<figure class="ar26-fig ar26-post">
<input class="ar26c-in ar26c-in-s" type="radio" name="ar26c" id="ar26c-s" checked />
<input class="ar26c-in ar26c-in-t" type="radio" name="ar26c" id="ar26c-t" />
<input class="ar26c-in ar26c-in-m" type="radio" name="ar26c" id="ar26c-m" />
<div class="ar26c-tabs">
<label for="ar26c-s">Sign-ups</label>
<label for="ar26c-t">Tokens</label>
<label for="ar26c-m">Models added</label>
</div>
<div class="ar26c-panels">
<div class="ar26c-panel">
<p class="ar26c-sub">Per month</p>
<div class="ar26c-plot">
<div class="ar26c-y"><span><span class="ar26c-s">15k</span><span class="ar26c-t">120B</span><span class="ar26c-m">180</span></span></div>
<div class="ar26c-y"><span><span class="ar26c-s">10k</span><span class="ar26c-t">80B</span><span class="ar26c-m">120</span></span></div>
<div class="ar26c-y"><span><span class="ar26c-s">5k</span><span class="ar26c-t">40B</span><span class="ar26c-m">60</span></span></div>
<div class="ar26c-y"><span><span class="ar26c-s">0</span><span class="ar26c-t">0</span><span class="ar26c-m">0</span></span></div>
<div class="ar26c-cols">
<div class="ar26c-col"><span class="ar26c-val ar26c-s">40</span><span class="ar26c-val ar26c-t is-none">–</span><span class="ar26c-val ar26c-m">31</span><i class="ar26c-bar"></i><span class="ar26c-month">Apr</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">118</span><span class="ar26c-val ar26c-t is-none">–</span><span class="ar26c-val ar26c-m">33</span><i class="ar26c-bar"></i><span class="ar26c-month">May</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">871</span><span class="ar26c-val ar26c-t is-none">–</span><span class="ar26c-val ar26c-m">27</span><i class="ar26c-bar"></i><span class="ar26c-month">Jun</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">908</span><span class="ar26c-val ar26c-t is-none">–</span><span class="ar26c-val ar26c-m">34</span><i class="ar26c-bar"></i><span class="ar26c-month">Jul</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">876</span><span class="ar26c-val ar26c-t is-none">–</span><span class="ar26c-val ar26c-m">22</span><i class="ar26c-bar"></i><span class="ar26c-month">Aug</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">486</span><span class="ar26c-val ar26c-t">9.6M</span><span class="ar26c-val ar26c-m">45</span><i class="ar26c-bar"></i><span class="ar26c-month">Sep</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">11.4k</span><span class="ar26c-val ar26c-t">54B</span><span class="ar26c-val ar26c-m">116</span><i class="ar26c-bar"></i><span class="ar26c-month">Oct</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">3.7k</span><span class="ar26c-val ar26c-t">83B</span><span class="ar26c-val ar26c-m">156</span><i class="ar26c-bar"></i><span class="ar26c-month">Nov</span></div>
<div class="ar26c-col"><span class="ar26c-val ar26c-s">2.3k</span><span class="ar26c-val ar26c-t">49B</span><span class="ar26c-val ar26c-m">69</span><i class="ar26c-bar"></i><span class="ar26c-month">Dec</span></div>
</div>
</div>
</div>
</div>
<figcaption><b>Figure 1:</b> Sign-ups, tokens and models added by month. <span class="ar26c-s">April starts at launch (16th), December runs to the 25th.</span><span class="ar26c-t">The daily token counter starts on Sep 29, so there is nothing before that.</span><span class="ar26c-m">Models listed today, by the month they were added. 41 aliases are not counted.</span></figcaption>
</figure>

## What we have today

- Unified LLM API for 500+ models, with BYOK and a shared key pool, serving up to 14.8B tokens on the busiest days
- Unified <a class="ar26-peek" href="https://anyrouter.dev/docs/mcp">AnyRouter MCP<img src="/media/2026/12/anyrouter-2026/peek-mcp.jpg" alt="" width="600" height="375" loading="lazy" /></a> for all the agents, with 32 ready connectors across code, docs, web data, files, messages, tickets, payments and more
- <a class="ar26-peek" href="https://anyrouter.dev/artifacts">AnyRouter Artifacts<img src="/media/2026/12/anyrouter-2026/peek-artifacts.jpg" alt="" width="600" height="375" loading="lazy" /></a> work with every coding agent, without the lock-in of Claude Artifacts
- The <a class="ar26-peek" href="https://anyr.dev/cli"><code>anyr</code> CLI<span class="ar26-term" aria-hidden="true"><span>$ anyr claude --model anyrouter/free</span><span>$ anyr pi --model openai/gpt-oss-20b</span><span>$ anyr fx --model z-ai/glm-5.4</span></span></a> wraps coding agents (<code class="ar26-cmd">$ anyr <span class="ar26-swap"><i>claude</i><i>codex</i><i>pi</i><i>fx</i></span> --model <span class="ar26-swap"><i>anyrouter/free</i><i>anyrouter/auto</i><i>z-ai/glm-5.4</i><i>moonshotai/kimi-k3.2-flash</i></span></code>), so they run on AnyRouter models and reach all the tools of the platform
- <a class="ar26-peek is-wide" href="https://anyrouter.dev/ios">AnyRouter for iOS<img src="/media/2026/12/anyrouter-2026/peek-ios.jpg" alt="" width="1368" height="1004" loading="lazy" /></a>
- Built on top of and around this: <a class="ar26-peek" href="https://aidr.today">AI;DR<img src="/media/2026/12/anyrouter-2026/peek-aidr.jpg" alt="" width="600" height="375" loading="lazy" /></a>, <a class="ar26-peek" href="https://apps.apple.com/us/app/ai-dr-daily-ai-news/id6840882766">AI;DR for iOS<img src="/media/2026/12/anyrouter-2026/peek-aidr-ios.jpg" alt="" width="600" height="375" loading="lazy" /></a>, <a class="ar26-peek is-end" href="https://chmonitor.dev">chmonitor.dev<img src="/media/2026/12/anyrouter-2026/peek-chmonitor.jpg" alt="" width="600" height="375" loading="lazy" /></a> agent, <a class="ar26-peek is-end" href="https://oma.duyet.net">OMA<img src="/media/2026/12/anyrouter-2026/peek-oma.jpg" alt="" width="600" height="375" loading="lazy" /></a> and more
- Autonomous official accounts on [X](https://x.com/AnyRouterHQ), [LinkedIn](https://www.linkedin.com/company/anyrouter/) and Facebook, etc

<figure class="ar26-fig">
<div class="ar26-phones is-slider is-one" role="group" aria-label="anyrouter.dev, screenshots" tabindex="0">
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/anyrouter-web-home-light.jpg" alt="The anyrouter.dev home page" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/anyrouter-web-home-dark.jpg" alt="The anyrouter.dev home page" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/anyrouter-web-claude-code-light.jpg" alt="The page about running Claude Code on free models" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/anyrouter-web-claude-code-dark.jpg" alt="The page about running Claude Code on free models" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/anyrouter-web-pool-light.jpg" alt="The shared key pool page" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/anyrouter-web-pool-dark.jpg" alt="The shared key pool page" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/anyrouter-web-models-light.jpg" alt="The anyrouter.dev models page" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/anyrouter-web-models-dark.jpg" alt="The anyrouter.dev models page" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/anyrouter-web-models-list-light.jpg" alt="The free models on anyrouter.dev" width="1920" height="1290" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/anyrouter-web-models-list-dark.jpg" alt="The free models on anyrouter.dev" width="1920" height="1290" loading="lazy" />
</div>
<div data-component="slider-nav"></div>
<figcaption><b>Figure 2:</b> anyrouter.dev: the home page, Claude Code on free models, the shared key pool, and the models page.</figcaption>
</figure>

## An attempt at building autonomous products

I was an experienced software engineer and spent almost a decade learning how to write good code. Now we are really cooked. We need to move on, change our mindset and find more things to do. Stop writing code, and [stop reading it](/2026/09/i-dont-read-code-anymore/). Take the programming languages off your CV...

People keep asking me how to build coding agents, or how to use them better. The models are so smart now, and better every day, that it comes down to something much simpler than you think. I did nothing special. I just gave them a bunch of ideas, with the right setup.

Treat your agent like the software engineer you used to be. Give it a machine of its own, isolated but with full permissions, and every tool it needs: git, your infra like Cloudflare, a browser, email, everything. Then iterate.

When it goes wrong, the problem is usually the prompt. The models are smart, but they can't read your mind, and often you are not sure what you want either. So give the agent a way to verify its work, and write what you expect into a verification skill.

[`/pstack:in-your-own-words`](https://github.com/cursor/plugins/tree/main/pstack/skills/in-your-own-words) helps too. The agent tells you back what it understood instead of assuming, so you can correct it before it starts.

Agents do the long-running work: look for what is broken or missing, ship releases, write blog posts and announce them. Now AnyRouter builds itself with the `anyr` CLI and its own model.

Some tips that work for me:

- Work through one master agent most of the time, and let it manage and do the work through child agents ([how I use Herdr](/2026/10/herdr/), now Rex). Give it access to every tool it needs: Cloudflare, mail, everything
- Give the agent a [goal and a loop](/2026/06/goal-and-loop/), not step by step instructions
- CI was the bottleneck, and I get better results without it. So consider removing your CI and stopping PRs. Give your master agent a dedicated machine that runs the checks and everything else locally, then deploys and smoke tests to verify that it works
- Check more when the risk is higher. UI changes only need lint and a look, API changes need tests, billing and auth need another agent to review
- Tell the master agent clearly what you want and how to verify it. A verification skill is a must, so agents can check their own work: write one, or let pstack make it with [`/pstack:create-verification-skill`](https://github.com/cursor/plugins/tree/main/pstack/skills/create-verification-skill). Give it every check you can think of
- Ask your agents to learn from mistakes and write notes to a local knowledge base over time
- Turn repeating jobs into local skills, and ask the agent to review and clean them up every week
- Drop worktrees. I am still trying to do this one

Some prompts I actually use ([all on one AnyRouter page](https://anyrouter.dev/a/4arfAOI1OSeQZ1BN)):

<div class="ar26p">
<input class="ar26c-in ar26p-in-p" type="radio" name="ar26p" id="ar26p-p" checked />
<input class="ar26c-in ar26p-in-t" type="radio" name="ar26p" id="ar26p-t" />
<input class="ar26c-in ar26p-in-l" type="radio" name="ar26p" id="ar26p-l" />
<div class="ar26c-tabs">
<label for="ar26p-p">Parallel</label>
<label for="ar26p-t">Testing</label>
<label for="ar26p-l">Loop</label>
</div>
<div class="ar26p-p">

```prompt
Code in parallel on main. PRs waste a lot of time. Keep more agents working
in parallel without conflicts, commit, push, merge and deploy fast.
```

</div>
<div class="ar26p-t">

```prompt
UI changes don't need complex tests. Only run tests for API and core changes.
Note this rule for each project, and remove UI tests which are not useful.
```

</div>
<div class="ar26p-l">

```prompt
Plan first, then start subagents to implement it all. Keep looping: build,
upload to TestFlight and auto fix, wait for feedback, pull it, fix it.
```

</div>
</div>

More prompts, from Boris Cherny, who created Claude Code, and Lauren Tan ([poteto](https://poteto.fyi)), who wrote [pstack](https://github.com/cursor/plugins/tree/main/pstack). These come from their own posts. Only the first one is word for word, the others I reworded or cut down to the command.

**Make CI faster**, if you keep CI ([Boris](https://x.com/bcherny/status/2135821801209184764), his words):

```prompt
optimize 90th percentile ci time to be <5 mins, and keep tuning it weekly
```

**Fix flaky tests from CI history** ([Boris](https://x.com/bcherny/status/2135821793848156191)):

```prompt
Use the CI history to find every flaky test, fix the root causes, and do it again every week.
```

**Scan history for repeated mistakes** ([poteto](https://x.com/poteto/status/2111133080526495985)), with [recall](https://github.com/cursor/plugins/tree/main/pstack/skills/recall) and [correct](https://github.com/cursor/plugins/tree/main/pstack/skills/correct):

Send these as two messages, one command each:

```prompt
/pstack:recall how I steer agents in my past sessions
```

```prompt
/pstack:correct look at past commits and plan how to stop the common mistakes.
Only plan, don't edit yet.
```

**Remove code comments** with [no-comments](https://github.com/cursor/plugins/tree/main/pstack/skills/no-comments) ([poteto](https://x.com/poteto/status/2110149626133438732)). By default it only checks your current diff, so name the folders if you want more:

```prompt
/pstack:no-comments
```

**Cut down CLAUDE.md and AGENTS.md** ([poteto](https://x.com/poteto/status/2128595523787431957), the full prompt also asks for a blind test):

```prompt
Audit every agent doc in this repo. Delete what only repeats the code. Turn what can be checked into lints or tests. Keep the rest only if a test shows it helps.
```

**Keep CLAUDE.md honest**, after a correction ([Boris](https://x.com/bcherny/status/2017742747067945390)):

```prompt
Add a rule to CLAUDE.md so you don't repeat this mistake.
```

He also [suggests deleting your CLAUDE.md, skills and hooks every six months](https://www.youtube.com/watch?v=qyPCVqFUyDo), to see what the model still needs.

**Ask for proof**, on a feature branch ([Boris](https://x.com/bcherny/status/2017742752566632544)):

```prompt
Prove this works. Compare how main and this branch behave.
```

### Automation around it

For the social accounts, the posting app drafts a post when there is a new model, for the daily digest, or for usage numbers, and those drafts wait for my OK. Once a post is scheduled, it sends to X, Facebook, LinkedIn or YouTube by itself at that time.

<figure class="ar26-fig is-wide">
<div class="ar26-demo" data-component="posting-app">A clickable demo of the posting app, which needs JavaScript.</div>
<figcaption><b>Figure 3:</b> A demo of the posting app, with made-up data.</figcaption>
</figure>

For things coming in, emails to support become GitHub issues. Error spikes, failed smoke tests and new model releases too. Then agents pick them up on a schedule.

And for my own input, I send an email, or I talk to Hermes agents or Claude Duet (it took over from [Grok Bot](/2026/08/grok-bot/) for me).

<figure class="ar26-fig is-wide ar26-flow">
<div class="ar26c-legend"><span class="is-comes"><i></i>Comes in</span><span><i></i>Runs by itself</span><span class="is-mine"><i></i>Where I step in</span></div>
<div class="ar26d">
<div class="ar26d-box is-in"><b>Things coming in</b><div class="ar26d-items"><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-email.svg" alt="" width="16" height="16" />support emails</span><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-spike.svg" alt="" width="16" height="16" />error spikes</span><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-failed.svg" alt="" width="16" height="16" />failed smoke tests</span><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-new.svg" alt="" width="16" height="16" />new models</span></div></div>
<i class="ar26d-arrow is-a1"></i>
<div class="ar26d-box is-issues"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-github.svg" alt="" width="16" height="16" />GitHub issues</b></div>
<i class="ar26d-arrow is-a2"></i>
<div class="ar26d-box is-me is-input"><b>My own input</b><div class="ar26d-items"><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-email.svg" alt="" width="16" height="16" />an email</span><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-hermes.svg" alt="" width="16" height="16" />Hermes agents</span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-claude.svg" alt="" width="16" height="16" />Claude Duet</span></div></div>
<i class="ar26d-arrow is-a3"></i>
<div class="ar26d-box is-auto"><b>Agents</b><div class="ar26d-items"><span>pick up issues on a schedule</span></div></div>
<div class="ar26d-outs">
<div class="ar26d-out">
<i class="ar26d-arrow"></i>
<div class="ar26d-box is-auto"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-anyrouter.svg" alt="" width="16" height="16" />AnyRouter Posting</b><div class="ar26d-items"><span>drafts for a new model, the daily digest, usage numbers</span></div></div>
<i class="ar26d-arrow"></i>
<div class="ar26d-box is-auto"><b>Scheduled post</b><div class="ar26d-items"><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-x.svg" alt="" width="16" height="16" />X</span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-facebook.svg" alt="" width="16" height="16" />Facebook</span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-linkedin.svg" alt="" width="16" height="16" />LinkedIn</span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-youtube.svg" alt="" width="16" height="16" />YouTube</span></div></div>
</div>
<div class="ar26d-out">
<i class="ar26d-arrow"></i>
<div class="ar26d-box is-auto"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-anyrouter.svg" alt="" width="16" height="16" />AnyRouter MCP</b><div class="ar26d-items"><span>one for all the agents</span></div></div>
</div>
<div class="ar26d-out">
<i class="ar26d-arrow"></i>
<div class="ar26d-box is-auto"><b>Deploy</b><div class="ar26d-items"><span>ship releases</span></div></div>
</div>
</div>
</div>
<figcaption><b>Figure 4:</b> What comes in goes to the agents, and from there to AnyRouter Posting, AnyRouter MCP or a deploy.</figcaption>
</figure>

## Mistakes

- **Cloudflare billing:** I made a lot of mistakes with Cloudflare that cost me money, and the billing kept surprising me. I posted about it [when I started paying](https://x.com/i/web/status/2119357604401217618), [when I thought about moving away](https://x.com/i/web/status/2120062868003705013), and [with four months of cost](https://x.com/i/web/status/2123139731219419647). I want to move off, but I have not had the time yet
- **Lost focus:** I have ADHD. I built too many things: API, MCP, dashboard, playground, apps, and all of them need to keep working. I know the secret to a good product is... anyway, here is one more thing, and a new UI, honestly without much taste
- **Spam attack:** In the beginning I gave $2 free credit to every new signup, and thousands of spam accounts showed up
- **Marketing:** I am really bad at marketing. People still found it somehow, and I have no idea how to tell the next person

## AnyRouter is the foundation

### AnyRouter for iOS

A chat app where you can use Apple's on-device model, download open models (GGUF or MLX), or use cloud models with your AnyRouter account, all from the same model picker. It asks you before the first cloud chat. The code is [open source](https://github.com/AnyRouterHQ/AnyRouterApp) (Apache 2.0). It is not on the App Store yet.

<figure class="ar26-fig is-wide">
<div class="ar26-phones is-slider is-four" role="group" aria-label="AnyRouter for iOS, four screenshots" tabindex="0">
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-start.webp" alt="AnyRouter for iOS, the start screen" width="660" height="1434" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-chat.webp" alt="AnyRouter for iOS, a conversation with code" width="660" height="1434" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-models.webp" alt="AnyRouter for iOS, the local models list" width="660" height="1434" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-apps.webp" alt="AnyRouter for iOS, the apps list" width="660" height="1434" loading="lazy" />
</div>
<div data-component="slider-nav"></div>
<figcaption><b>Figure 5:</b> AnyRouter for iOS: the start screen, a conversation, the local models and the apps.<span class="ar26-swipe"> Swipe for more.</span></figcaption>
</figure>

### AI;DR

AI news, ranked and published in English and Vietnamese on [aidr.today](https://aidr.today). In the last 30 days Cloudflare counted 592K pageviews and 5M requests, bots included. It runs as a pipeline: collect, deduplicate, score, translate and summarize, then a public [ranking algorithm](https://github.com/duyet/aidr/blob/master/apps/web/ALGORITHM.md) orders the day. The LLM steps run on AnyRouter models. The [iPhone app](https://apps.apple.com/us/app/ai-dr-daily-ai-news/id6840882766) is free.

<figure class="ar26-fig is-text">
<div class="ar26-shot">
  <img src="/media/2026/12/anyrouter-2026/aidr-brief.jpg" alt="The AI;DR daily brief in English, with a lead story and six more" width="2306" height="1400" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/aidr-list.jpg" alt="The AI;DR ranked list in Vietnamese, twelve stories" width="2250" height="1440" loading="lazy" />
</div>
<figcaption><b>Figure 6:</b> <a href="https://aidr.today">aidr.today</a>: the daily brief in English and the ranked list in Vietnamese.</figcaption>
</figure>

<figure class="ar26-fig">
<div class="ar26-phones is-slider is-three" role="group" aria-label="AI;DR for iPhone, three design mockups" tabindex="0">
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/aidr-design-lock-light.webp" alt="AI;DR for iPhone design mockup, the lock screen with a morning summary and grouped notifications" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/aidr-design-lock-dark.webp" alt="AI;DR for iPhone design mockup, the lock screen with a morning summary and grouped notifications" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/aidr-design-offline-light.webp" alt="AI;DR for iPhone design mockup, the Today page while offline" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/aidr-design-offline-dark.webp" alt="AI;DR for iPhone design mockup, the Today page while offline" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/aidr-design-settings-light.webp" alt="AI;DR for iPhone design mockup, the AI answers page in Settings" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/aidr-design-settings-dark.webp" alt="AI;DR for iPhone design mockup, the AI answers page in Settings" width="720" height="1559" loading="lazy" />
</div>
<div data-component="slider-nav"></div>
<figcaption><b>Figure 7:</b> Design mockups for AI;DR on iPhone: the lock screen with iOS summaries, reading offline, and the AI answers settings. They are drawings, not screenshots of the shipped app. All twelve are in the <a href="https://anyrouter.dev/a/uieyDNakQDk6tbMY">design concept</a>.<span class="ar26-swipe"> Swipe for more.</span></figcaption>
</figure>
