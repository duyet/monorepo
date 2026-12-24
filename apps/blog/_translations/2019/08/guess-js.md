---
title: Guess.js
description: "Guess.js is a library and a set of tools that improve UX from data, statistics, and machine learning. Plus how to install the Gatsby plugin."
---

Guess.js is a set of libraries and tools that use data and algorithms to improve a site's UX. The algorithms use page content and Google Analytics data, and [predictive analytics](https://en.wikipedia.org/wiki/Predictive_analytics), to speed up page loads with `<link rel="[prerender/prefetch/preload]">` and decide which resources to fetch first. It guesses which link the user will click next from the current page.

> **Note (2025)**: The Guess.js project is no longer actively maintained. Modern frameworks such as Next.js and Remix already ship similar features through prefetching and automatic code splitting. This post stays up as a reference for the idea of ML-driven bundling.

Preloading resources is a good way to make a page faster. Preloading everything wastes bandwidth, especially on mobile. Guess.js helps with that.

![Guess.js](https://4.bp.blogspot.com/-Gjsnx_YH4HM/XU2UV2DlnnI/AAAAAAABFVM/LjDl6ilxQeYPzQgs_acID9VEwy4L62QsACK4BGAYYCw/s400/guess.png)

You can watch the official Guess.js launch from Addy Osmani and Ewa Gasperowicz at Google I/O 2018:

[Watch on YouTube — Google I/O 2018 announcement](https://www.youtube.com/watch?v=Mv-l3-tJgGk&t=2275s)

# Install Guess.js in Gatsby

With the [gatsby-plugin-guess-js](https://www.gatsbyjs.org/packages/gatsby-plugin-guess-js/) plugin, Guess.js pulls Google Analytics data at build time and builds a prediction model: which page is the user most likely to click from the current one.

The plugin does two things:

- When it generates HTML pages, it adds `<link prefetch>` for resources of the pages the user is likely to open next. As soon as someone lands, the browser starts downloading those next pages in the background.
- After a person has viewed a few pages, the plugin keeps predicting the pages after that and prefetches their resources.

## Install

```
npm install --save gatsby-plugin-guess-js
```

Open `gatsby-config.js`

```js
// In your gatsby-config.js
module.exports = {
  plugins: [
    {
      resolve: 'gatsby-plugin-guess-js',
      options: {
        // Find the view id in the GA admin in a section labeled "views"
        GAViewID: `VIEW_ID`,
        minimumThreshold: 0.03,
        // The "period" for fetching analytic data.
        period: {
          startDate: new Date('2018-1-1'),
          endDate: new Date(),
        },
      },
    },
  ],
}
```

Wire it into CI

CI can fail because the plugin asks you to sign in to a Google Analytics account to fetch data. You can set `jwt` so it reads the data on its own.

```js
// In your gatsby-config.js
module.exports = {
  plugins: [
    {
      resolve: 'gatsby-plugin-guess-js',
      options: {
        // Find the view id in the GA admin in a section labeled "views"
        GAViewID: `VIEW_ID`,
        minimumThreshold: 0.03,
        // Set Google Analytics jwt with Google Service Account email and private key
        jwt: {
          client_email: `GOOGLE_SERVICE_ACCOUNT_EMAIL`,
          private_key: `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`,
        },
        // The "period" for fetching analytic data.
        period: {
          startDate: new Date('2018-1-1'),
          endDate: new Date(),
        },
      },
    },
  ],
}
```

# References

- Machine Learning-Driven Bundling. The Future of JavaScript Tooling. https://blog.mgechev.com/2018/03/18/machine-learning-data-driven-bundling-webpack-javascript-markov-chain-angular-react/
- Teach Your Bundler Users’ Habits https://www.youtube.com/watch?v=L5tPWCB7jX0
- Predictive analytics https://en.wikipedia.org/wiki/Predictive_analytics
- Guess.js organization on GitHub https://github.com/guess-js
- Guess.js Route Parser https://github.com/guess-js/guess/tree/master/packages/parser#react
- Guess.js on GitHub https://github.com/guess-js/guess
- Gatsby.js https://www.gatsbyjs.org/
- Guess.js plugin for Gatsby https://github.com/guess-js/gatsby-guess
- Demo of Gatsby.js using Guess.js https://guess-gatsby-wikipedia.firebaseapp.com/
