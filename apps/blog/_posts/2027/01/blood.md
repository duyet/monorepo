---
title: blood
date: 2027-01-02
author: Duyet
category: AI
series: AI Harness Engineering
tags:
  - AI
  - Agents
  - Blood
slug: /2027/01/blood
design: blood
thumbnail: /media/2027/01/blood/thumbnail.png
ogImage: /media/2027/01/blood/thumbnail.png
description: "2027 is going to be even more crazy. Languages are designed for agents now, not for humans."
---

2027 is a year of even more crazy things. More frontier labs will build more languages optimized for agents, like this Blood language by Anomaly. Just before it, Anthropic released [Rattle](https://github.com/anthropics/rattle) as a research preview, a language that proves code correct, made for a time when LLMs write most of the code.

<mark>Languages are not designed for humans anymore.</mark> They are designed for <mark>agents</mark>.

<aside>Blood in short: a new language from <a href="https://github.com/anomalyco/blood">Anomaly</a>, the team behind OpenCode. Memory safe, no garbage collector, native code and WebAssembly. Early pre-alpha, not for production yet. <a href="https://blood-lang.org">blood-lang.org</a></aside>

## Copy this to your agent

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

You don't have to learn the language first. Your agent does. The repo ships [a skill](https://github.com/anomalyco/blood/blob/main/skills/blood/SKILL.md) for it.

## Everything gets rewritten

I believe <mark>all the best applications in history will be rewritten</mark>.

It already started. I keep an unofficial directory, [Blood Bank](https://bloodbank.duyet.net). On January 1 it had 370 projects: 117 rewrites and 253 built from scratch.

Here are the 20 most impressive, each next to the tool it replaces. Press a picture to load its video, then press play.

<ol class="blood-top">
<li>
<div class="blood-video"><a href="https://x.com/mynameisyahia/status/2136600291478798415"><img src="/media/2027/01/blood/blood-browser.jpg" alt="Play the Blood Browser video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Blood Browser</strong> instead of headless Chromium</div>
<div class="blood-figure"><strong>34×</strong> less memory</div>
<div class="blood-bars">
<div><span>Chromium</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>1,011 MB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="2.87%" height="10" aria-hidden="true"></svg></span><span>29 MB</span></div>
</div>
<div class="blood-note">Crawling 933 pages, also 3.8× faster. The gap is smaller on heavy sites, and Chrome wins some. <a href="https://github.com/context-dot-dev/blood-browser">Repo</a>, <a href="https://x.com/mynameisyahia/status/2136600291478798415">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/alecharmon/status/2138082357391638889"><img src="/media/2027/01/blood/smear.jpg" alt="Play the smear video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>smear</strong> instead of FFmpeg</div>
<div class="blood-figure"><strong>14.3×</strong> faster, WebM to MP4</div>
<div class="blood-note">On Linux. MOV to MKV is 13.4×, MP4 to VP9 is 6.4×. What smear can’t do yet, it hands to FFmpeg. <a href="https://github.com/alecharmon/smear">Repo</a>, <a href="https://x.com/alecharmon/status/2138082357391638889">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/firecrawl/status/2138316467187667209"><img src="/media/2027/01/blood/firecrawl-local-in-blood.jpg" alt="Play the Firecrawl Local video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Firecrawl Local</strong> instead of its Rust version</div>
<div class="blood-figure"><strong>11.2×</strong> more pages per second</div>
<div class="blood-bars">
<div><span>Rust</span><span class="blood-track"><svg width="8.91%" height="10" aria-hidden="true"></svg></span><span>980 pages/s</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>10,993 pages/s</span></div>
</div>
<div class="blood-note">1,478 saved pages on an M5 Max, no internet in the test. On live docs the two are less than a second apart. <a href="https://github.com/firecrawl/firecrawl-blood">Repo</a>, <a href="https://x.com/firecrawl/status/2138316467187667209">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/ashnwor/status/2137454326553379095"><img src="/media/2027/01/blood/bloodpdf.jpg" alt="Play the bloodpdf video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>bloodpdf</strong> instead of headless Chrome</div>
<div class="blood-figure"><strong>25.9×</strong> faster PDF</div>
<div class="blood-bars">
<div><span>Chrome</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>1,817 ms</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="3.86%" height="10" aria-hidden="true"></svg></span><span>70.1 ms</span></div>
</div>
<div class="blood-note">A 100-page table on an M3 Pro, against a Chrome that is already running. <a href="https://github.com/ilyasakin/bloodpdf">Repo</a>, <a href="https://x.com/ashnwor/status/2137454326553379095">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/sahrahub/status/2138650927338787006"><img src="/media/2027/01/blood/bloodana.jpg" alt="Play the Bloodana video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Bloodana</strong> instead of Grafana</div>
<div class="blood-figure"><strong>68 MB</strong> of memory, not 2,356 MB</div>
<div class="blood-bars">
<div><span>Grafana</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>2,356 MB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="2.89%" height="10" aria-hidden="true"></svg></span><span>68 MB</span></div>
</div>
<div class="blood-note">500 people watching. On a 1 GB server Grafana runs out of memory in 7 seconds. Grafana also does far more. <a href="https://github.com/grotadmorv/bloodana">Repo</a>, <a href="https://x.com/sahrahub/status/2138650927338787006">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/prasad_pilla/status/2135737606780686593"><img src="/media/2027/01/blood/bpip.jpg" alt="Play the bpip video" width="506" height="281" loading="lazy"></a></div>
<div class="blood-name"><strong>bpip</strong> instead of pip</div>
<div class="blood-figure"><strong>84.1×</strong> faster install</div>
<div class="blood-bars">
<div><span>pip</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>616.4 ms</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="1.18%" height="10" aria-hidden="true"></svg></span><span>7.3 ms</span></div>
</div>
<div class="blood-note"><code>requests</code>, already in the cache, on an M1 Pro against pip 26.1.2. <a href="https://github.com/tryalan-ai/bpip">Repo</a>, <a href="https://x.com/prasad_pilla/status/2135737606780686593">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/nparadise0001/status/2138766659670188338"><img src="/media/2027/01/blood/blood-docs-rubric.jpg" alt="Play the Paragore video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Paragore</strong> instead of Tiptap</div>
<div class="blood-figure"><strong>9.5 ms</strong> to make War and Peace bold</div>
<div class="blood-bars">
<div><span>Tiptap</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>8.6 s</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="0.11%" height="10" aria-hidden="true"></svg></span><span>9.5 ms</span></div>
</div>
<div class="blood-note">The whole book, 562,490 words, in Chromium against Tiptap 3.35.4. The video calls it Rubric. <a href="https://github.com/Vajbratya/blooddocs">Repo</a>, <a href="https://x.com/nparadise0001/status/2138766659670188338">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/_skris/status/2137915490198814955"><img src="/media/2027/01/blood/transfuse.jpg" alt="Play the Transfuse video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Transfuse</strong> instead of Postman</div>
<div class="blood-figure"><strong>2.39 MB</strong> app, not 502 MB</div>
<div class="blood-bars">
<div><span>Postman</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>502 MB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="0.48%" height="10" aria-hidden="true"></svg></span><span>2.39 MB</span></div>
</div>
<div class="blood-note">Memory when idle is about 52 MB, against about 400 MB. <a href="https://github.com/s-kris/transfuse">Repo</a>, <a href="https://x.com/_skris/status/2137915490198814955">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/nichtleoo/status/2138575888253939914"><img src="/media/2027/01/blood/hermes-agent-in-blood.jpg" alt="Play the Hermes Agent video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Hermes Agent</strong> instead of its Python version</div>
<div class="blood-figure"><strong>60 ms</strong> to the first answer</div>
<div class="blood-bars">
<div><span>Python</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>553 ms</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="10.85%" height="10" aria-hidden="true"></svg></span><span>60 ms</span></div>
</div>
<div class="blood-note">v0.1.0 with a local test server, on a Ryzen 9 7950X3D. Install size went from 630 MB to 64.6 MB. Unofficial port. <a href="https://github.com/duozokker/hermes-agent-blood">Repo</a>, <a href="https://x.com/nichtleoo/status/2138575888253939914">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/erkamyaman_ng/status/2135994546345374146"><img src="/media/2027/01/blood/blood-native.jpg" alt="Play the Blood Native video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Blood Native</strong> instead of JavaScript in React Native</div>
<div class="blood-figure"><strong>7.2 ms</strong> per letter in a search</div>
<div class="blood-bars">
<div><span>React Native</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>93.7 ms</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="7.68%" height="10" aria-hidden="true"></svg></span><span>7.2 ms</span></div>
</div>
<div class="blood-note">50,000 names on an iPhone 18 Pro simulator, React Native 0.88.2 with <code>memo</code>. Creating a list takes the same time in both. <a href="https://github.com/erkamyaman/blood-native">Repo</a>, <a href="https://x.com/erkamyaman_ng/status/2135994546345374146">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/elie2222/status/2137190515451867314"><img src="/media/2027/01/blood/blood-bot.jpg" alt="Play the Blood Bot video" width="556" height="364" loading="lazy"></a></div>
<div class="blood-name"><strong>Blood Bot</strong> instead of Rakazo’s Electron client</div>
<div class="blood-figure"><strong>17 MiB</strong> app, not 635 MiB</div>
<div class="blood-bars">
<div><span>Electron</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>635 MiB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="2.68%" height="10" aria-hidden="true"></svg></span><span>17 MiB</span></div>
</div>
<div class="blood-note">On macOS. Idle memory is 70 MiB, against 306 MiB. An early comparison, and the features differ. <a href="https://github.com/rakazobot/bloodbot">Repo</a>, <a href="https://x.com/elie2222/status/2137190515451867314">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/treyorr20/status/2136225161909064152"><img src="/media/2027/01/blood/platelet.jpg" alt="Play the Platelet video" width="506" height="281" loading="lazy"></a></div>
<div class="blood-name"><strong>Platelet</strong> instead of Polars</div>
<div class="blood-figure"><strong>10×</strong> less memory</div>
<div class="blood-bars">
<div><span>Polars</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>844 MiB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="9.24%" height="10" aria-hidden="true"></svg></span><span>78 MiB</span></div>
</div>
<div class="blood-note">Joining a 60-million-row Parquet file with a small one, on an M4. For data already in memory, the two use about the same. <a href="https://github.com/treyorr/platelet">Repo</a>, <a href="https://x.com/treyorr20/status/2136225161909064152">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/deepam02/status/2138665714143854635"><img src="/media/2027/01/blood/bloodvm.jpg" alt="Play the BloodVM video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>BloodVM</strong> instead of Firecracker</div>
<div class="blood-figure"><strong>14×</strong> shorter snapshot pause</div>
<div class="blood-bars">
<div><span>Firecracker</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>213–233 ms</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="7.04%" height="10" aria-hidden="true"></svg></span><span>13–15 ms</span></div>
</div>
<div class="blood-note">The first snapshot of a busy VM, copied ahead, on an AMD EPYC against Firecracker 1.19.0. BloodVM itself uses more memory. <a href="https://github.com/Deepam02/bloodvm">Repo</a>, <a href="https://x.com/deepam02/status/2138665714143854635">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/maracodev/status/2138845454230069273"><img src="/media/2027/01/blood/bloodsocket.jpg" alt="Play the BloodSocket video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>BloodSocket</strong> instead of Laravel Reverb</div>
<div class="blood-figure"><strong>8.7×</strong> less memory</div>
<div class="blood-bars">
<div><span>Reverb</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>7,556 MiB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="11.45%" height="10" aria-hidden="true"></svg></span><span>865 MiB</span></div>
</div>
<div class="blood-note">100,000 people connected to one server, with kernel TLS. Without it BloodSocket takes 2,535 MiB. <a href="https://github.com/Maraco91/BloodSocket">Repo</a>, <a href="https://x.com/maracodev/status/2138845454230069273">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/explise12/status/2138967547156607284"><img src="/media/2027/01/blood/hemium.jpg" alt="Play the Hemium video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Hemium</strong> instead of Appium</div>
<div class="blood-figure"><strong>22.4×</strong> faster start</div>
<div class="blood-bars">
<div><span>Appium</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>1,265 ms</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="4.43%" height="10" aria-hidden="true"></svg></span><span>56 ms</span></div>
</div>
<div class="blood-note">The server, with an Android 17 emulator, against Appium 4.2.0. On iOS it is 3.3×. The tests themselves take about the same time. <a href="https://github.com/explise/hemium">Repo</a>, <a href="https://x.com/explise12/status/2138967547156607284">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/advany/status/2138957316334489958"><img src="/media/2027/01/blood/blood-seo.jpg" alt="Play the Blood SEO video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Blood SEO</strong> instead of OpenSEO</div>
<div class="blood-figure"><strong>6 MB</strong> of memory when idle, not 830 MB</div>
<div class="blood-bars">
<div><span>OpenSEO</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>830 MB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="0.72%" height="10" aria-hidden="true"></svg></span><span>6 MB</span></div>
</div>
<div class="blood-note">Against OpenSEO 0.1.38 in Docker on the same Mac. OpenSEO also does things that Blood SEO doesn’t. <a href="https://github.com/ogentoai/bloodseo">Repo</a>, <a href="https://x.com/advany/status/2138957316334489958">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/heman10x/status/2136434933052908026"><img src="/media/2027/01/blood/llama-blood.jpg" alt="Play the llama.blood video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>llama.blood</strong> instead of llama.cpp</div>
<div class="blood-figure"><strong>1.74×</strong> more tokens per second</div>
<div class="blood-bars">
<div><span>llama.cpp</span><span class="blood-track"><svg width="57.41%" height="10" aria-hidden="true"></svg></span><span>175.0 tok/s</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>304.8 tok/s</span></div>
</div>
<div class="blood-note">16 agents on one shared prompt, Llama 3.2 3B on an M4 MacBook Air, one round, against the faster llama.cpp setting. For one user llama.cpp is about as fast, or faster. <a href="https://github.com/Heman10x-NGU/llama.blood">Repo</a>, <a href="https://x.com/heman10x/status/2136434933052908026">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/code_kartik/status/2138295876594675831"><img src="/media/2027/01/blood/hemo.jpg" alt="Play the hemo video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>hemo</strong> instead of ngrok</div>
<div class="blood-figure"><strong>17×</strong> less memory than frp</div>
<div class="blood-bars">
<div><span>frp</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>55.5 MB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="5.77%" height="10" aria-hidden="true"></svg></span><span>3.2 MB</span></div>
</div>
<div class="blood-note">Relay and client on a 2-CPU Linux machine. It is measured against frp, not ngrok. frp encrypts its link, hemo does not yet. <a href="https://github.com/KartikLabhshetwar/hemo">Repo</a>, <a href="https://x.com/code_kartik/status/2138295876594675831">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/hieussr/status/2138192538435821878"><img src="/media/2027/01/blood/mailflare-for-macos.jpg" alt="Play the Mailflare video" width="556" height="308" loading="lazy"></a></div>
<div class="blood-name"><strong>Mailflare</strong> instead of its Swift version</div>
<div class="blood-figure"><strong>700×</strong> faster at finding today’s mail</div>
<div class="blood-note">Search in tables is 17× faster. A port in progress: the app still uses SwiftUI and a Rust mail engine. <a href="https://github.com/coworkinc/mailflare-blood">Repo</a>, <a href="https://x.com/hieussr/status/2138192538435821878">post</a></div>
</li>
<li>
<div class="blood-video"><a href="https://x.com/MameliFilippo/status/2135517000004784316"><img src="/media/2027/01/blood/mu.jpg" alt="Play the mu video" width="506" height="281" loading="lazy"></a></div>
<div class="blood-name"><strong>mu</strong> instead of its Rust version</div>
<div class="blood-figure"><strong>32%</strong> smaller program</div>
<div class="blood-bars">
<div><span>Rust</span><span class="blood-track"><svg width="100%" height="10" aria-hidden="true"></svg></span><span>3.79 MiB</span></div>
<div><span>Blood</span><span class="blood-track"><svg width="68.34%" height="10" aria-hidden="true"></svg></span><span>2.59 MiB</span></div>
</div>
<div class="blood-note">On Apple silicon. Cold start went from 3.77 ms to 3.05 ms. The port took about 10 minutes. <a href="https://x.com/MameliFilippo/status/2135517000004784316">Post</a></div>
</li>
</ol>

<p class="blood-dim">Videos and numbers come from the makers, on X and in their repos. I haven't tested them. Where the repo is newer than the video, I use the repo's number. Bars are drawn to scale.</p>

<a class="blood-rest" href="https://bloodbank.duyet.net">See the rest in Blood Bank</a>

## Really fast

These are the project's own numbers from [blood-lang.org](https://blood-lang.org). I did not run them.

| Search | Blood | ripgrep 14 | Faster |
|---|---|---|---|
| 50 MB log, regex | 36.3 ms | 86.2 ms | <mark>2.37×</mark> |
| Source code, words | 34.8 ms | 72.7 ms | 2.09× |
| Whole folder, count | 14.1 ms | 21.0 ms | 1.49× |

The site also claims 15× faster than jq filtering a 15 MB JSON file, 1.23× faster than libjpeg-turbo decoding a 4K JPEG, and a WebAssembly module 1.36× smaller than Rust after gzip.

The number I like more: in Blood's own 3.6 million lines, checking a one-line change to a compiler function takes about 0.2 seconds. For an agent that writes, checks and fixes all day, that loop matters a lot.

## What comes next

Blood will not be the last one. I believe we will see more languages like this: <mark>more features</mark>, <mark>smaller</mark>, <mark>better</mark>, <mark>pushing the hardware to the limit</mark>.

And everything is done by agents. They write the code, check it, and rewrite it again when a better language shows up. We say what we want.

Last September I wrote that [I don't read code anymore](/2026/09/i-dont-read-code-anymore/). Now I think code is not even written for me to read.

Welcome to 2027.
