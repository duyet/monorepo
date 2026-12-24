---
title: Migrate Blogger to Gatsby
description: "I migrated from Blogger to Gatsby."
---

The first posts on this blog started in 2014. I used Google's Blogger for many years.
Overall Blogger was fine. I trusted it, it stayed up around 99.99%, it was free, image storage was unlimited, and it was simple.

Blogger has been upgraded a few times, but it still has enough gaps that it is no longer a match for Medium, Ghost, WordPress, and the rest. Two things I was unhappy with: _(1) the editor is old and has no real way to insert code_, and _(2) the theme system is still old XML_.

![](/media/2019/blogger_old_editor.png)
With Blogger's editor, syntax highlighting meant switching to HTML mode, wrapping the code in `<pre class="prettyprint">...</pre>`, then using [code-prettify](https://github.com/google/code-prettify) to render it.

I decided to move the blog to [Gatsby](https://gatsbyjs.org) and deploy it on [Netlify](https://www.netlify.com). What I wanted:

- Fast, and very fast
- Easy to customize, working in React and GraphQL
- The blog editor is a code editor. I can write posts in VS Code.
- Git: version control for the whole blog.
- Markdown instead of a WYSIWYG/HTML tool.
  - Markdown is simple and easy to read.
  - It can convert to HTML.
  - The formatting is flexible.
  - Math formulas in LaTeX are easy.
- Netlify
  - Deploy the blog on a CDN
  - Auto build and deploy (CI/CD)
  - Rollback
  - Split traffic to multiple branches

# Migrate Blogger to Gatsby

I started from [gatsby-starter-lumen](https://github.com/alxshelepenok/gatsby-starter-lumen). I will keep adjusting it over time until it fits.

I spent one day moving everything to the new platform without bothering readers. Links stayed the same. The only change people notice is that the blog is faster :D

The steps:

- Export the old blog: in Blogger, **Settings** > **Other** > **Content (pages, posts & comments)**
  ![](/media/2019/blogger_export.png)

- Blogger exports every post into one XML file, **blog-08-07-2019.xml**

- I used Jekyll's [jekyll-import](https://import.jekyllrb.com/docs/blogger/). Gatsby and Jekyll post formats are close enough.

  ```bash
  $ ruby -r rubygems -e 'require "jekyll-import";
  JekyllImport::Importers::Blogger.run({
    "source"                => "blog-08-07-2019.xml",
    "no-blogger-info"       => false
    "replace-internal-link" => false
  })'
  ```

- That gave me a folder of HTML posts. I used `h2m` to convert them to Markdown. More detail in this post: https://blog.abhi.host/blog/2017/09/29/Migrate-Blog-to-Jekyll/

- In the end, every post was Markdown:
  ![](/media/2019/blogger_export_md.png)

- I tweaked each post a bit so it fit Gatsby. I set `slug` from `blogger_orig_url` in the export, so each post kept its URL. I added `category`, `tag`, and so on, and cleaned up old posts. All of that is easy with VS Code's _Find and Replace_.

  ```markdown
      slug: /2019/04/shorten-url-voi-firebase.html

  ...
  ```

- Push everything to GitHub, set up Netlify to deploy. That part took about 5 minutes. Every git update makes Netlify rebuild. Convenient.
  ![](/media/2019/blogger_setup_netlify.png)

- After deploy, point the domain DNS at Netlify. I use Cloudflare, so that was quick too.

  ![](/media/2019/new_blog_gatsby.png)

# Performance

The blog loads faster now, even though I have not optimized it with Gatsby's libraries yet.

I measured it with Google's [Web.dev/Measure](https://web.dev/measure).

![](/media/2019/new_blog_perf.png)

100 on performance and on Best Practices. The report is [here](https://lighthouse-dot-webdotdevsite.appspot.com/lh/html?url=https://duyet.netlify.com#performance).

I can also write posts in Markdown in `VS Code` now. Fast, and accurate.

![](/media/2019/new_editor_vscode.png)
