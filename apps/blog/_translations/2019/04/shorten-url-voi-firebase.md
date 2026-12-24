---
title: A Super Simple URL Shortener with Firebase Dynamic Links
description: "goo.gl has shut down and was replaced by Firebase Dynamic Links. I used the Dynamic Links API and Firebase to build a very simple URL shortener, and this post shares the source plus Firebase's simple deploy."
---

[goo.gl has shut down](https://www.searchenginejournal.com/goo-gl/246569/), and it was replaced by Firebase [Dynamic Links](https://firebase.google.com/docs/dynamic-links). I used the Dynamic Links API and Firebase to build a [very simple URL shortener](https://s.duyet.net/), shown below. This post is a short walkthrough, the source, and how simple a Google Firebase deploy is.

**Demo: [https://s.duyet.net](https://s.duyet.net/)**

[![](https://1.bp.blogspot.com/-mOYlbR85Tpw/XMciLyM34pI/AAAAAAAA_bE/aJtpyjh8Us0E5pbp8y6Djz4XA_qHmGFIACLcBGAs/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.11.23%2BPM.png)](https://1.bp.blogspot.com/-mOYlbR85Tpw/XMciLyM34pI/AAAAAAAA_bE/aJtpyjh8Us0E5pbp8y6Djz4XA_qHmGFIACLcBGAs/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.11.23%2BPM.png)

Source: [https://github.com/duyet/firebase-shorten-url](https://github.com/duyet/firebase-shorten-url)  
Services used:

- Firebase Functions
- Firebase Hosting
- Dynamic Links

## Step 1: Set up Firebase Functions

Follow the steps here: [https://firebase.google.com/docs/functions/get-started](https://firebase.google.com/docs/functions/get-started), including

- Set up Node.js and the Firebase CLI
- Initialize Firebase SDK for Cloud Functions
- Turn on Dynamic Links  
  [![](https://3.bp.blogspot.com/-cCVwSlW79zE/XMckrgE5OiI/AAAAAAAA_bQ/thCrS7fDnHEtqKHGW_z9JeMPL3B48SdnQCLcBGAs/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.19.25%2BPM.png)](https://3.bp.blogspot.com/-cCVwSlW79zE/XMckrgE5OiI/AAAAAAAA_bQ/thCrS7fDnHEtqKHGW_z9JeMPL3B48SdnQCLcBGAs/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.19.25%2BPM.png)
- Source for the `addUrl` API

```js
const axios = require('axios')

// The Cloud Functions for Firebase SDK to create Cloud Functions and setup triggers.
const functions = require('firebase-functions')

// The Firebase Admin SDK to access the Firebase Realtime Database.
const admin = require('firebase-admin')
const app = admin.initializeApp()

const config = functions.config().config
const apiKey = process.env.API_KEY || config.api_key || app.options_.apiKey
const firebaseDynamicLinkApi = `https://firebasedynamiclinks.googleapis.com/v1/shortLinks?key=${apiKey}`
const domainUriPrefix = config.domain_uri_prefix || 'https://duyeturl.page.link'

exports.addUrl = functions.https.onRequest(async (req, res) => {
  const link = req.query.url || req.body.url || null

  try {
    let result = await axios.post(firebaseDynamicLinkApi, {
      dynamicLinkInfo: {
        domainUriPrefix,
        link,
      },
      suffix: {
        option: 'SHORT',
      },
    })

    res.json(result.data)
  } catch (e) {
    console.error(e.message)
    res.status(500).json('error')
  }
})
```

- Deploy Firebase Functions:

```
firebase deploy --only functions
```

## Step 2: Firebase Hosting, web UI

The site uses [Gatsby React](https://gatsbyjs.org/). Source is in the hosting folder: [https://github.com/duyet/firebase-shorten-url/tree/master/hosting](https://github.com/duyet/firebase-shorten-url/tree/master/hosting)

The API and the redirect live in `firebase.json`. Watch the rewrites for `/api/add` and `/r/**`.

```js
{
    "functions": {
    "predeploy": [
        "npm --prefix \"$RESOURCE_DIR\" run lint"
    ],
    "source": "functions"
    },
    "hosting": {
    "cleanUrls": true,
    "trailingSlash": false,
    "public": "hosting/public",
    "ignore": [
        "firebase.json",
        "**/.*",
        "**/node_modules/**"
    ],
    "rewrites": [
        { "source": "/api/add", "function": "addUrl" },
        { "source": "/r/**", "dynamicLinks": true },
        {
        "source": "**",
        "destination": "/index.html"
        }
    ]
    }
}
```

To test locally, open two terminals and run Firebase Functions and the Gatsby hosting app:

```
firebase serve
cd hosting && npm run develop
```

To build and deploy hosting:

```
cd hosting && npm run build && firebase deploy
```

[![](https://1.bp.blogspot.com/-JVpuNLRiG30/XMcpQ9rtPzI/AAAAAAAA_bc/dozCos8sL9cgJsH0Y97ntVPhxnkIVo59ACLcBGAs/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.41.36%2BPM.png)](https://1.bp.blogspot.com/-JVpuNLRiG30/XMcpQ9rtPzI/AAAAAAAA_bc/dozCos8sL9cgJsH0Y97ntVPhxnkIVo59ACLcBGAs/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.41.36%2BPM.png)

Result: [https://s.duyet.net](https://s.duyet.net/)

[![](https://1.bp.blogspot.com/-mOYlbR85Tpw/XMciLyM34pI/AAAAAAAA_bI/bZ3GGBH2QA0OLdC8HrwNl_nFF2TVMu8hQCEwYBhgL/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.11.23%2BPM.png)](https://1.bp.blogspot.com/-mOYlbR85Tpw/XMciLyM34pI/AAAAAAAA_bI/bZ3GGBH2QA0OLdC8HrwNl_nFF2TVMu8hQCEwYBhgL/s1600/Screen%2BShot%2B2019-04-29%2Bat%2B11.11.23%2BPM.png)

Right now, links created by Dynamic Links do not show up on the Firebase dashboard, and you cannot customize the keyword the way you can on the Firebase dashboard.

## References

1.  [https://s.duyet.net](https://s.duyet.net/)
2.  [Firebase Dynamic Links](https://firebase.google.com/docs/dynamic-links)
3.  [https://gatsbyjs.org](https://gatsbyjs.org/)
