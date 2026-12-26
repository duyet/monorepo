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
thumbnail: /media/2026/12/anyrouter-2026/thumbnail-2026-stem.jpg
ogImage: /media/2026/12/anyrouter-2026/og-2026-stem.png
design: anyrouter-2026
quote: /2026/07/anyrouter
description: "Building anyrouter.dev, the apps around it, and the agents that keep building it."
changelog:
  - date: "2026-12"
    note: "Original post"
---

Five months since [I was building anyrouter.dev](/2026/07/anyrouter/), 20K sign-ups, $1,600+ revenue. Very little, but a small success for trying to make a product that runs autonomously by agents, improves itself and gains some profit. AnyRouter was my idea of a foundation: a free pool of tokens from any model, to build more things around it. Tokens are now like gas or electricity, and with them it can build itself and keep improving, even without me.

<figure class="ar26-fig ar26-post">
<input class="ar26c-in ar26c-in-s" type="radio" name="ar26c" id="ar26c-s" checked />
<input class="ar26c-in ar26c-in-t" type="radio" name="ar26c" id="ar26c-t" />
<input class="ar26c-in ar26c-in-m" type="radio" name="ar26c" id="ar26c-m" />
<input class="ar26c-cum" type="checkbox" id="ar26c-cum" />
<div class="ar26c-tabs">
<label for="ar26c-s">Sign-ups</label>
<label for="ar26c-t">Tokens</label>
<label for="ar26c-m">Models<span class="ar26c-long"> added</span></label>
<label class="ar26c-switch" for="ar26c-cum"><span class="ar26c-long">Running total</span><span class="ar26c-short">Total</span><i aria-hidden="true"></i></label>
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
<div class="ar26c-panel">
<p class="ar26c-sub ar26c-s"><b>20,646</b> sign-ups</p>
<p class="ar26c-sub ar26c-t"><b>185B</b> tokens</p>
<p class="ar26c-sub ar26c-m"><b>533</b> models</p>
<div class="ar26c-plot">
<div class="ar26c-y"><span><span class="ar26c-s">24k</span><span class="ar26c-t">210B</span><span class="ar26c-m">600</span></span></div>
<div class="ar26c-y"><span><span class="ar26c-s">16k</span><span class="ar26c-t">140B</span><span class="ar26c-m">400</span></span></div>
<div class="ar26c-y"><span><span class="ar26c-s">8k</span><span class="ar26c-t">70B</span><span class="ar26c-m">200</span></span></div>
<div class="ar26c-y"><span><span class="ar26c-s">0</span><span class="ar26c-t">0</span><span class="ar26c-m">0</span></span></div>
<div class="ar26c-area"></div>
<div class="ar26c-cols">
<div class="ar26c-col"><i class="ar26c-dot is-early"></i><span class="ar26c-month">Apr</span></div>
<div class="ar26c-col"><i class="ar26c-dot is-early"></i><span class="ar26c-month">May</span></div>
<div class="ar26c-col"><i class="ar26c-dot is-early"></i><span class="ar26c-month">Jun</span></div>
<div class="ar26c-col"><i class="ar26c-dot is-early"></i><span class="ar26c-month">Jul</span></div>
<div class="ar26c-col"><i class="ar26c-dot is-early"></i><span class="ar26c-month">Aug</span></div>
<div class="ar26c-col"><i class="ar26c-dot"></i><span class="ar26c-month">Sep</span></div>
<div class="ar26c-col"><i class="ar26c-dot"></i><span class="ar26c-month">Oct</span></div>
<div class="ar26c-col"><i class="ar26c-dot"></i><span class="ar26c-month">Nov</span></div>
<div class="ar26c-col"><i class="ar26c-dot"></i><span class="ar26c-month">Dec</span></div>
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
- The <a class="ar26-peek" href="https://anyr.dev/cli"><code>anyr</code> CLI<span class="ar26-term" aria-hidden="true"><span>$ anyr claude --model anyrouter/free</span><span>$ anyr pi --model openai/gpt-oss-20b</span><span>$ anyr fx --model z-ai/glm-5.4</span></span></a> wraps coding agents, so they run on AnyRouter models and reach all the tools of the platform <code class="ar26-cmd"><span class="ar26-swap"><i>$ anyr <b>claude</b> --model <b>anyrouter/free</b></i><i>$ anyr <b>codex</b> --model <b>anyrouter/auto</b></i><i>$ anyr <b>pi</b> --model <b>z-ai/glm-5.4</b></i><i>$ anyr <b>fx</b> --model <b>moonshotai/kimi-k3.2-flash</b></i></span></code>
- <a class="ar26-peek is-wide" href="https://anyrouter.dev/ios">AnyRouter for iOS<img src="/media/2026/12/anyrouter-2026/peek-ios.jpg" alt="" width="1368" height="1004" loading="lazy" /></a>
- Built on top of and around this: <a class="ar26-peek" href="https://aidr.today">AI;DR<img src="/media/2026/12/anyrouter-2026/peek-aidr.jpg" alt="" width="1600" height="1000" loading="lazy" /></a>, <a class="ar26-peek" href="https://apps.apple.com/us/app/ai-dr-daily-ai-news/id6840882766">AI;DR for iOS<img src="/media/2026/12/anyrouter-2026/peek-aidr-ios.jpg" alt="" width="1600" height="1000" loading="lazy" /></a>, <a class="ar26-peek is-end" href="https://chmonitor.dev">chmonitor.dev<img src="/media/2026/12/anyrouter-2026/peek-chmonitor.jpg" alt="" width="1600" height="1000" loading="lazy" /></a> agent, <a class="ar26-peek is-end" href="https://oma.duyet.net">OMA<img src="/media/2026/12/anyrouter-2026/peek-oma.jpg" alt="" width="1600" height="1000" loading="lazy" /></a> and more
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
<div data-component="shot-zoom"></div>
<figcaption><b>Figure 2:</b> anyrouter.dev: the home page, Claude Code on free models, the shared key pool, and the models page.</figcaption>
</figure>

## An attempt at building autonomous products

I was an experienced software engineer and spent almost a decade learning how to write good code. Now we are really cooked. We need to move on, change our mindset and find more things to do. Stop writing code, and [stop reading it](/2026/09/i-dont-read-code-anymore/). Take the programming languages off your CV...

People keep asking me how to build coding agents, or how to use them better. The models are so smart now, and better every day, that it comes down to something much simpler than you think. I did nothing special. I just gave them a bunch of ideas, with the right setup.

Treat your agent like the software engineer you used to be. Give it a machine of its own, isolated but with full permissions, and every tool it needs: git, your infra like Cloudflare, a browser, email, everything. Then iterate.

When it goes wrong, the problem is usually the prompt. The models are smart, but they can't read your mind, and often you are not sure what you want either. So give the agent a way to verify its work, and write what you expect into a verification skill. [`/pstack:in-your-own-words`](https://github.com/cursor/plugins/tree/main/pstack/skills/in-your-own-words) helps too. The agent tells you back what it understood instead of assuming, so you can correct it before it starts.

Some tips that work for me:

- **One master agent.** Talk to it and let child agents do the work ([how I use Herdr](/2026/10/herdr/), now Rex and Claude Duet and Projects). Give it bigger tasks and a [goal](/2026/06/goal-and-loop/), not step by step instructions. Tell it to "fix the crash" and it will only fix that crash. If you want a crash-free app, tell it that, and give it access to your crash tracker (Sentry, Bugsink, etc).
- **Describe your outcome.** Write down what you want, the constraints, how you know you've achieved it, and how to verify it. [`/pstack:create-verification-skill`](https://github.com/cursor/plugins/tree/main/pstack/skills/create-verification-skill) can make a verification skill, or create one as a native Claude Code skill. For example, "I want API latency down 50%": just say that, and how to measure the 50%. Claude analyzes it, finds the bottlenecks and optimizes them for you.
- **CI is the bottleneck.** I get better results without CI. Let the agent run the checks on its own machine, deploy, then smoke test. Use a Stop hook to trigger the tests. Consider dropping PRs too.
- **Put your principles in `./docs` or local skills.** Product principles, design principles and threat models, so your team and Claude work from the same ones. If you have to correct Claude twice, make it a rule.
- **Keep docs and rules small.** Remove what goes stale over time. `/doctor prompt-audit CLAUDE.md` shows which lines it would delete or rewrite, and why. Tell the agent what is outdated, and let it keep adjusting and fix itself.
- **No comments in code.** Tell your agent not to add them. The next agent trusts the comment, gets biased, and things get worse over time.

Some prompts I actually use ([all on one AnyRouter page](https://anyrouter.dev/a/4arfAOI1OSeQZ1BN)), and some adapted from Boris Cherny and [poteto](https://poteto.fyi), who wrote [pstack](https://github.com/cursor/plugins/tree/main/pstack):

<div data-component="prompt-deck">Prompt cards.</div>

### Automation around it

For the social accounts, the posting app drafts a post when there is a new model, for the daily digest, or for usage numbers. Once a post is scheduled, it sends to X, Facebook, LinkedIn or YouTube by itself at that time.

For things coming in, emails to support become GitHub issues. Error spikes, failed smoke tests and new model releases too. Then agents pick them up on a schedule and [we close the loop](/2026/06/goal-and-loop/).

And for my own input, I email a bot, or I talk to Hermes agents, Claude Duet, Rex or Herdr (Claude Duet took over from [Grok Bot](/2026/08/grok-bot/) for me).

<figure class="ar26-fig is-wide ar26-flow">
<div class="ar26c-legend"><span class="is-comes"><i></i>Comes in</span><span><i></i>Runs by itself</span><span class="is-mine"><i></i>Where I step in</span></div>
<div class="ar26d">
<div class="ar26d-loop" data-component="flow-loop"></div>
<div class="ar26d-box is-issues"><b>Things coming in</b><div class="ar26d-items"><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-email.svg" alt="" width="16" height="16" />support emails</span><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-new.svg" alt="" width="16" height="16" />new models</span></div><span class="ar26d-down" aria-hidden="true">↓</span><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-github.svg" alt="" width="16" height="16" />GitHub issues</b></div>
<i class="ar26d-arrow is-a2"></i>
<div class="ar26d-box is-me is-input"><b>My own input</b><div class="ar26d-items"><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-email.svg" alt="" width="16" height="16" />bot email</span><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-hermes.svg" alt="" width="16" height="16" />Hermes agents</span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-claude-duet.png" alt="" width="16" height="16" />Claude Duet</span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-rex.png" alt="" width="16" height="16" />Rex / <img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-herdr.ico" alt="" width="16" height="16" />Herdr</span></div></div>
<i class="ar26d-arrow is-a3"></i>
<div class="ar26d-box is-auto is-agents"><b>Agents</b><div class="ar26d-items"><span>pick up issues on a schedule</span></div><div class="ar26d-tools">
<div class="ar26d-box is-tool"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-anyrouter.svg" alt="" width="16" height="16" />AnyRouter MCP</b></div>
<div class="ar26d-box is-tool"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-anyrouter.svg" alt="" width="16" height="16" />AnyRouter CLI</b></div>
<div class="ar26d-box is-tool"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-anyrouter.svg" alt="" width="16" height="16" />AnyRouter Posting</b><div class="ar26d-items is-logos"><span><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-x.svg" alt="X" width="16" height="16" /></span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-facebook.svg" alt="Facebook" width="16" height="16" /></span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-linkedin.svg" alt="LinkedIn" width="16" height="16" /></span><span><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-youtube.svg" alt="YouTube" width="16" height="16" /></span></div></div>
<div class="ar26d-box is-tool is-deploy"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-computer.svg" alt="" width="16" height="16" />Deploy</b></div>
</div>
<div class="ar26d-stack"><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-cloudflare.svg" alt="Cloudflare" title="Cloudflare" width="16" height="16" /><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-posthog.svg" alt="PostHog" title="PostHog" width="16" height="16" /><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-ga4.svg" alt="Google Analytics" title="Google Analytics" width="16" height="16" /><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-appstore.png" alt="App Store Connect" title="App Store Connect" width="16" height="16" /><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-github.svg" alt="GitHub" title="GitHub" width="16" height="16" /><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-gmail.png" alt="Gmail" title="Gmail" width="16" height="16" /><img class="ar26d-logo" src="/media/2026/12/anyrouter-2026/logo-firecrawl.svg" alt="Firecrawl" title="Firecrawl" width="16" height="16" /></div></div>
<i class="ar26d-arrow is-a4"></i>
<div class="ar26d-after">
<div class="ar26d-box is-auto is-smoke"><b>Smoke test</b><div class="ar26d-items"><span>if it fails</span></div></div>
<div class="ar26d-box is-auto is-runtime"><b><img class="ar26d-logo is-mono" src="/media/2026/12/anyrouter-2026/logo-anyrouter.svg" alt="" width="16" height="16" />Runtime issue tracker</b><div class="ar26d-items"><span>error spikes</span></div></div>
</div>
</div>
<figcaption><b>Figure 3:</b> What comes in goes to the agents, which post, use AnyRouter MCP and the CLI, and deploy. A failed smoke test, or an error that AnyRouter catches while running, goes back to GitHub issues.</figcaption>
</figure>

## Mistakes and doing bad

- **Cloudflare billing:** I made a lot of mistakes with Cloudflare that cost me money, and the billing kept surprising me ([when I started paying](https://x.com/i/web/status/2119357604401217618), [when I thought about moving away](https://x.com/i/web/status/2120062868003705013), and [with four months of cost](https://x.com/i/web/status/2123139731219419647)). I need to take the time to seriously look at that.
- **Lost focus:** My ADHD keeps me building too many things at once, and I lose focus on the main thing: API, MCP, dashboard, playground, apps, and all of them need to keep working. My ego hides that AnyRouter is not a good product. I know the secret to a good product is... anyway, here is one more thing, and a new UI, honestly without much taste
- **Spam attack:** In the beginning I gave $2 free credit to every new signup, and thousands of spam accounts showed up. I changed the rules and the benefits many times, and they still find a way. I need to make the agents aware of it, and smarter at watching for that abuse.
- **Marketing:** I am really bad at marketing. People still found it somehow, and I have no idea how to tell the next person

## AnyRouter is the foundation

AnyRouter is my foundation. I put a free pool of models behind one API, so when I have a new idea, the model part is already there. I build the other things on top of it, and they are also how I find what is broken in AnyRouter itself.

I would say it again: writing code is over, and you can build anything now. Just give it a bunch of ideas. Ship is king if you are a solo founder or a small startup, as it always was.

### AnyRouter for iOS

A chat app where you can use Apple's on-device model, download open models (GGUF or MLX), or use cloud models with your AnyRouter account, all from the same model picker. It asks you before the first cloud chat.

<figure class="ar26-fig is-wide">
<div class="ar26-phones is-slider is-four" role="group" aria-label="AnyRouter for iOS, four screenshots" tabindex="0">
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-start.webp" alt="AnyRouter for iOS, the start screen" width="660" height="1434" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-chat.webp" alt="AnyRouter for iOS, a conversation with code" width="660" height="1434" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-models.webp" alt="AnyRouter for iOS, the local models list" width="660" height="1434" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/anyrouter-ios-apps.webp" alt="AnyRouter for iOS, the apps list" width="660" height="1434" loading="lazy" />
</div>
<div data-component="slider-nav"></div>
<figcaption><b>Figure 4:</b> AnyRouter for iOS: the start screen, a conversation, the local models and the apps.<span class="ar26-swipe"> Swipe for more.</span></figcaption>
</figure>

### AI;DR

AI news, ranked and published in English and Vietnamese on [aidr.today](https://aidr.today). In the last 30 days Cloudflare counted 592K pageviews and 5M requests, bots included. It runs as a pipeline: collect, deduplicate, score, translate and summarize, then a public [ranking algorithm](https://github.com/duyet/aidr/blob/master/apps/web/ALGORITHM.md) orders the day. The LLM steps run on AnyRouter models. The [iPhone app](https://apps.apple.com/us/app/ai-dr-daily-ai-news/id6840882766) is free.

<figure class="ar26-fig is-full">
<div class="ar26-phones is-slider is-mixed" role="group" aria-label="aidr.today and AI;DR on iPhone" tabindex="0">
  <img src="/media/2026/12/anyrouter-2026/aidr-brief.jpg" alt="The AI;DR daily brief in English, with a lead story and six more" width="2306" height="1400" loading="lazy" />
  <img src="/media/2026/12/anyrouter-2026/aidr-list.jpg" alt="The AI;DR ranked list in Vietnamese, twelve stories" width="2250" height="1440" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/aidr-design-lock-light.webp" alt="AI;DR for iPhone design mockup, the lock screen with a morning summary and grouped notifications" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/aidr-design-lock-dark.webp" alt="AI;DR for iPhone design mockup, the lock screen with a morning summary and grouped notifications" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/aidr-design-offline-light.webp" alt="AI;DR for iPhone design mockup, the Today page while offline" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/aidr-design-offline-dark.webp" alt="AI;DR for iPhone design mockup, the Today page while offline" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/aidr-design-settings-light.webp" alt="AI;DR for iPhone design mockup, the AI answers page in Settings" width="720" height="1559" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/aidr-design-settings-dark.webp" alt="AI;DR for iPhone design mockup, the AI answers page in Settings" width="720" height="1559" loading="lazy" />
</div>
<div data-component="slider-nav"></div>
<figcaption><b>Figure 5:</b> <a href="https://aidr.today">aidr.today</a>: the daily brief in English and the ranked list in Vietnamese. Then AI;DR on iPhone: the lock screen with iOS summaries, reading offline, and the AI answers settings (<a href="https://anyrouter.dev/a/uieyDNakQDk6tbMY">some more design</a>).</figcaption>
</figure>

### chmonitor

An open source dashboard and advisor for ClickHouse. It reads the system tables, shows what the cluster is doing and suggests what to change next. Its AI agent runs on AnyRouter models: you ask about your cluster, it reads it with tools and answers with the evidence.

<figure class="ar26-fig is-text">
<div class="ar26-phones is-slider is-one" role="group" aria-label="The chmonitor agent, screenshots" tabindex="0">
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/chmonitor-answer-light.jpg" alt="The chmonitor agent, on anyrouter/agent, checking replication status with a tool" width="1600" height="1118" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/chmonitor-answer-dark.jpg" alt="The chmonitor agent, on anyrouter/agent, checking replication status with a tool" width="1600" height="1118" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/chmonitor-prompt-light.jpg" alt="A chmonitor finding with a prompt to paste into your coding agent" width="1600" height="1118" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/chmonitor-prompt-dark.jpg" alt="A chmonitor finding with a prompt to paste into your coding agent" width="1600" height="1118" loading="lazy" />
</div>
<div data-component="slider-nav"></div>
<figcaption><b>Figure 6:</b> <a href="https://chmonitor.dev">chmonitor</a>: the agent, running on <code>anyrouter/agent</code>, checks replication with a tool; a finding comes with a prompt for your coding agent.</figcaption>
</figure>

### OMA

Open Managed Agents was my open source, self-hosted take on the Claude Managed Agents API: agents with skills, MCP servers, vaults and a sandbox, on Cloudflare Workers or Docker. The idea was that any model goes through AnyRouter.

I have stopped working on it. It already looks out of date: a persistent agent, like Grok Bot, Claude Duet or Muse Bot, is a better design.

<figure class="ar26-fig is-text">
<div class="ar26-phones is-slider is-one" role="group" aria-label="The OMA landing page, screenshots" tabindex="0">
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/oma-models-light.jpg" alt="OMA: any model, including AnyRouter, and any sandbox" width="1600" height="1000" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/oma-models-dark.jpg" alt="OMA: any model, including AnyRouter, and any sandbox" width="1600" height="1000" loading="lazy" />
  <img class="ar26-shot-light" src="/media/2026/12/anyrouter-2026/oma-configure-light.jpg" alt="OMA: configure, compose and run an agent" width="1600" height="1000" loading="lazy" />
  <img class="ar26-shot-dark" src="/media/2026/12/anyrouter-2026/oma-configure-dark.jpg" alt="OMA: configure, compose and run an agent" width="1600" height="1000" loading="lazy" />
</div>
<div data-component="slider-nav"></div>
<figcaption><b>Figure 7:</b> <a href="https://oma.duyet.net">oma.duyet.net</a>: any model and any sandbox, and how an agent is put together.</figcaption>
</figure>
