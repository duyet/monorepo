---
title: "Node.js: crawler techniques and extracting data with Node.js"
description: "University admissions season was on, and I had a project to collect applicant data from university sites. The goal was every applicant's details (exam ID, name, age, subject scores, major preferences, the school they applied to, and so on). The annoying part is that each school publishes the data in a very... messy and sloppy way."
---

University admissions season was on, and I had a project to collect applicant data from university sites. The goal was every applicant's details (exam ID, name, age, subject scores, major preferences, the school they applied to, and so on). The annoying part is that each school publishes the data in a very... messy and sloppy way.
A modern school shows the data straight on the web. Another just uploads an Excel file. Worse, some dump it into a PDF :v
My job was to collect data from those raw sources automatically. Each school is its own module, with its own crawler. This post is mostly about the most typical crawler shapes, and about how much Node.js can do here.

> **NOTE (2025)**: This post was written in 2015 and is mostly a historical reference. The basic web-scraping techniques still hold, but the Node.js ecosystem has moved a lot. Today you should look at newer tools such as **Puppeteer**, **Playwright**, or **Cheerio** instead of node-crawler.

![](https://3.bp.blogspot.com/-Cwxzj6-qXVo/VcXRtQa3L4I/AAAAAAAACss/YD6WVCG84JE/s1600/nodejs-crawler.png)

#### Github project

The project code is on Github: [https://github.com/duyet/Crawler-DKXT-DH-2015](https://github.com/duyet/Crawler-DKXT-DH-2015)

## Scrape an HTML table and follow the trail (when the table is paginated)

This is the easy way, and the most common crawler shape. When a table is paginated, you have to write the spider so it can find the next-page link until it has all the content.

I use the node-crawler package (npm package: [`crawler`](https://www.npmjs.com/package/crawler), source: [https://github.com/duyet/node-crawler](https://github.com/duyet/node-crawler)).

Install:

```
$ npm install crawler
```

The crawler module can:

- Scrape HTML by DOM
- Use jQuery-style selectors on the backend to find and pull elements on the page
- Tune the pool size, the number of requests, and retries (try again if a request fails)
- Tune the priority of links

```js
var Crawler = require('crawler')
var url = require('url')

var c = new Crawler({
  maxConnections: 10,
  // This will be called for each crawled page
  callback: function (error, result, $) {
    // $ is Cheerio by default
    //a lean implementation of core jQuery designed specifically for the server
    $('a').each(function (index, a) {
      var toQueueUrl = $(a).attr('href')
      c.queue(toQueueUrl)
    })
  },
})

// Queue just one URL, with default callback
c.queue('http://joshfire.com')

// Queue a list of URLs
c.queue(['http://jamendo.com/', 'http://tedxparis.com'])

// Queue URLs with custom callbacks & parameters
c.queue([
  {
    uri: 'http://parishackers.org/',
    jQuery: false,

    // The global callback won't be called
    callback: function (error, result) {
      console.log('Grabbed', result.body.length, 'bytes')
    },
  },
])

// Queue using a function
var googleSearch = function (search) {
  return 'http://www.google.fr/search?q=' + search
}
c.queue({
  uri: googleSearch('cheese'),
})

// Queue some HTML code directly without grabbing (mostly for tests)
c.queue([
  {
    html: '<p>This is a <strong>test</strong></p>',
  },
])
```

## Notes

The original post was written to walk through basic crawling techniques. The full reference project, with real examples, is on GitHub. To go further on modern crawling, look at the tools and libraries mentioned in the note above.
