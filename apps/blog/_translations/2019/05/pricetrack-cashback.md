---
title: "Pricetrack: Price Tracking and Cashback (by Firebase)"
description: "Pricetrack (https://pricetrack.web.app) is a small side project that tracks prices on ecommerce sites (tiki.vn, shopee.vn, and others), sends alerts, and does cashback. I shop a lot, so it catches fake price swings and tells me when to buy a sale; alerts go out by email or browser push when the price changes, drops, or crosses a threshold, and I built the whole thing on Google Firebase while testing the platform."
---

Pricetrack ([https://pricetrack.web.app](https://pricetrack.web.app/)) is a small side project of mine. It tracks prices continuously on ecommerce sites (**tiki.vn, shopee.vn, ...**), sends alerts, and does **[cashback](https://tracker.duyet.net/cashback/)**.  
I shop a lot, so Pricetrack helps me catch fake prices that jump around, or wait until there is a promotion and then buy.  
When the price changes, drops, or falls under the threshold I want, the tracker alerts me by email or by a browser push notification. I built the whole thing on Google [Firebase](http://firebase.google.com/). Pricetrack showed up while I was testing services on that platform.

**Update 2021**: After a while, Firebase got expensive. A few people had already warned me.  
I only wanted to try Firebase features on this project, so I shut down some of the crawling APIs.  
When I have time I will refactor it onto a cheaper, more efficient setup.

[![](https://1.bp.blogspot.com/-YI_vbZhajkU/XNl4r1H3CRI/AAAAAAABAgI/eZRSFuf3RXQsltqLb2_ObS_lWlE475n5wCLcBGAs/s1600/screenshot-detail.png)](https://1.bp.blogspot.com/-YI_vbZhajkU/XNl4r1H3CRI/AAAAAAABAgI/eZRSFuf3RXQsltqLb2_ObS_lWlE475n5wCLcBGAs/s1600/screenshot-detail.png)

Services [pricetrack](https://tracker.duyet.net/) uses:

1.  Backend: [Firebase Functions](https://firebase.google.com/docs/functions) (Node.js 8.x), serverless in the same vein as AWS Lambda
2.  Database: [Firestore](https://firebase.google.com/docs/firestore)
3.  Frontend: [Firebase Hosting](https://firebase.google.com/docs/hosting) (+ the [GatsbyJS](https://www.gatsbyjs.org/) framework) + [Firebase Authentication](https://firebase.google.com/docs/auth)

Demo: [https://pricetrack.web.app](https://pricetrack.web.app/) or [https://tracker.duyet.net](https://tracker.duyet.net/)  
Source code: [https://github.com/duyet/pricetrack](https://github.com/duyet/pricetrack)

**How does Pricetrack work?**

1.  The user signs in on the frontend and adds product URLs to track.
2.  Workers (Firebase Functions, really) run every 15 minutes, crawl the product, and pull price, name, stock, and so on.
3.  If something changed, a function fires an alert from the data in Firestore.
4.  Cashback is provided by [Accesstrade](https://s.duyet.net/r/accesstrade).

Each URL runs every 15 minutes. At a small scale, around 500 URLs, function calls and Firestore reads and writes still cost real money. I plan to move these workers to a cheaper platform. Serverless is not automatically cheaper than a traditional setup.

[![](https://4.bp.blogspot.com/-yjLFKumnkqU/XNl8gozJj2I/AAAAAAABAgs/SZGXZ2gb4jUTS9RKbBvemyoN3UwUEzGGwCLcBGAs/s1600/Screen%2BShot%2B2019-05-13%2Bat%2B9.17.24%2BPM.png)](https://4.bp.blogspot.com/-yjLFKumnkqU/XNl8gozJj2I/AAAAAAABAgs/SZGXZ2gb4jUTS9RKbBvemyoN3UwUEzGGwCLcBGAs/s1600/Screen%2BShot%2B2019-05-13%2Bat%2B9.17.24%2BPM.png)

With about 300 URLs I was over 31,000 function calls a day.

If I have time I will write a step-by-step on building Pricetrack on Firebase, including the downsides and the hard parts. The screenshots below are the ads.

[![](https://4.bp.blogspot.com/-qWer4_8UhKc/XNl84gVOOtI/AAAAAAABAg0/EpXkmgbUE5Y7df0o_4WvOrk9wTzBfYYSgCLcBGAs/s1600/screenshot-home.png)](https://4.bp.blogspot.com/-qWer4_8UhKc/XNl84gVOOtI/AAAAAAABAg0/EpXkmgbUE5Y7df0o_4WvOrk9wTzBfYYSgCLcBGAs/s1600/screenshot-home.png)

[![](https://2.bp.blogspot.com/-10Mnwwqwpw8/XNl86re22sI/AAAAAAABAg4/B67YJ6cS5Ds8iFZc775w5L46ZWSw01hAwCLcBGAs/s1600/screenshot-detail.png)](https://2.bp.blogspot.com/-10Mnwwqwpw8/XNl86re22sI/AAAAAAABAg4/B67YJ6cS5Ds8iFZc775w5L46ZWSw01hAwCLcBGAs/s1600/screenshot-detail.png)

[![](https://4.bp.blogspot.com/-El1Ibr9MTN0/XNl87g5iGpI/AAAAAAABAg8/dAp5GoZidschzMs3zy8ftuiSBlDVIoUNwCLcBGAs/s1600/screenshot-about.png)](https://4.bp.blogspot.com/-El1Ibr9MTN0/XNl87g5iGpI/AAAAAAABAg8/dAp5GoZidschzMs3zy8ftuiSBlDVIoUNwCLcBGAs/s1600/screenshot-about.png)

[![](https://2.bp.blogspot.com/-IYU-qtevl4c/XNl88SOs9cI/AAAAAAABAhA/VVYy92Ykqf4Y_dSHavmXrfV30Ia2gyRxgCLcBGAs/s1600/screenshot-cashback.png)](https://2.bp.blogspot.com/-IYU-qtevl4c/XNl88SOs9cI/AAAAAAABAhA/VVYy92Ykqf4Y_dSHavmXrfV30Ia2gyRxgCLcBGAs/s1600/screenshot-cashback.png)

[![](https://2.bp.blogspot.com/-_GpCFBsDRO0/XNl9CAP1VSI/AAAAAAABAhE/lmOIFpbksU0YrK7ol3XZ_r_h6NDkpLjkgCLcBGAs/s1600/intro-raw-api.png)](https://2.bp.blogspot.com/-_GpCFBsDRO0/XNl9CAP1VSI/AAAAAAABAhE/lmOIFpbksU0YrK7ol3XZ_r_h6NDkpLjkgCLcBGAs/s1600/intro-raw-api.png)
