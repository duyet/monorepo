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
thumbnail: /media/2026/07/anyrouter/anyrouter-intro.png
description: "Eight months after anyrouter.dev opened. 20,638 sign-ups, a larger pool, a small bill, and the agents still building it."
changelog:
  - date: "2026-12"
    note: "Original post"
---

Follow-up to [I am building anyrouter.dev](/2026/07/anyrouter/). The public cut of the year is [anyrouter.dev/2026](https://anyrouter.dev/2026).

We opened on April 16. A week later, 36 people had an account. On December 25 the same count is 20,638. Every account in between, nothing taken out to make the chart nicer. 500+ models sit behind the one key.

<div class="ar26">
<input class="ar26-sign" type="radio" name="ar26" id="ar26-sign" checked />
<input class="ar26-world" type="radio" name="ar26" id="ar26-world" />
<input class="ar26-money" type="radio" name="ar26" id="ar26-money" />
<div class="ar26-picks">
<label for="ar26-sign"><b>20,638</b><span>sign-ups</span></label>
<label for="ar26-world"><b>189</b><span>countries</span></label>
<label for="ar26-money"><b>$1,600+</b><span>revenue</span></label>
</div>
<div class="ar26-chart">
<p class="ar26-row"><span>Apr 23</span><span class="ar26-track"><i class="is-week"></i></span><span>36</span></p>
<p class="ar26-row"><span>Dec 25</span><span class="ar26-track"><i class="is-now"></i></span><span>20,638</span></p>
</div>
<p class="ar26-note ar26-note-sign">Same scale. The first 36 are still in there. On this bar they are a hairline.</p>
<p class="ar26-note ar26-note-world">Google Analytics, not a guess. People showed up from 189 countries. I did not run a campaign that explains that.</p>
<p class="ar26-note ar26-note-money">A bit over $1,600 for the year. Not a month. I am not going to break it into a chart I would have to invent.</p>
</div>

The shared pool is larger than it was in July. More idle keys in, more free models out. I don't have a pool size I trust enough to put on a bar, so I won't.

Traffic is the part I can't take credit for. Marketing is the part I am bad at. People found it anyway. I still don't know how to tell the next person it exists.

Cloudflare billing kept surprising me. I want off it. I have not had the time to move.

# Still the agents

The July post said the product builds itself at night. That did not change. An autonomous agent still goes looking for what is broken, missing, or just released, and another pass picks it up.

What changed is the loop. AnyRouter builds itself through the [`anyr`](https://anyrouter.dev) CLI and its own model. The connectors are one [MCP](https://anyrouter.dev/docs/mcp), not a different plugin for each agent. What those agents produce gets uploaded as an [AnyRouter artifact](https://anyrouter.dev/artifacts). Claude, Codex, Grok, whatever is running, can read the same file. It is not locked to one product the way Claude Design is.

# What I would change

One machine for the code and the deploy. I took CI out of that path. The agents were faster than the pipeline, and the pipeline was where things went strange.

Worktrees were how I kept parallel agents apart. I am trying to drop them. The agents should work in the same checkout, not a pile of copies that drift.

The models got better, so I stopped writing the task out in detail. What I give them now is a verification skill, and every check I can think of. That holds more than another page of instructions.

I will keep this one updated the same way as the [first post](/2026/07/anyrouter/).
