---
title: Autotrack turns 1.0
description: "Autotrack is a JavaScript library used with analytics.js. It gives developers more tools to track what users do on the web."
---

Autotrack is a JavaScript library used with [analytics.js](https://developers.google.com/analytics/devguides/collection/analyticsjs/?utm_campaign=analytics_discussion_autotrackturns1_080216&utm_source=gdev&utm_medium=blog). It gives developers more tools to track what users do on the web.

[![](https://4.bp.blogspot.com/-iLc0CpE-jZs/V8ftpMNqYkI/AAAAAAAAcro/TjcwWkEVSLY4Bz6p0FE6wBwE28oN-91zQCK4B/s1600/autotrack.png)](https://4.bp.blogspot.com/-iLc0CpE-jZs/V8ftpMNqYkI/AAAAAAAAcro/TjcwWkEVSLY4Bz6p0FE6wBwE28oN-91zQCK4B/s1600/autotrack.png)
Autotrack is an open source Google Analytics project, hosted on Github.

Github: [https://github.com/googleanalytics/autotrack](https://github.com/googleanalytics/autotrack)

Autotrack just shipped stable 1.0. It now ships several plugins, including Impression Tracker, Clean URL Tracker, Page Visibility Tracker, and more.

### To use it:

1. Add autotrack.js to the site

```html
<script
  type="text/javascript"
  src="https://cdnjs.cloudflare.com/ajax/libs/autotrack/1.0.1/autotrack.js"
></script>
```

2. Include it in ga

```html
<script>
  window.ga =
    window.ga ||
    function () {
      ;(ga.q = ga.q || []).push(arguments)
    }
  ga.l = +new Date()
  ga('create', 'UA-XXXXX-Y', 'auto')

  // Replace the following lines with the plugins you want to use.
  ga('require', 'eventTracker')
  ga('require', 'outboundLinkTracker')
  ga('require', 'urlChangeTracker')
  // ...

  ga('send', 'pageview')
</script>
```

You can also look at the Autotrack demo and tools here: https://ga-dev-tools.appspot.com/autotrack/

![](https://1.bp.blogspot.com/-lpnd0DzoKGE/V8fvaVPq7eI/AAAAAAAAcr4/EkOYxE_3E6AdwcxqimoT4v6LcfLV9tr-wCK4B/s1600/Screen%2BShot%2B2016-09-01%2Bat%2B4.05.30%2BPM.png)
