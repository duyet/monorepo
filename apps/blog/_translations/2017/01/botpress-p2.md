---
title: "Botpress, Part 2: Coding"
description: "Chatbot with Botpress, part 2."
---

Part 2. In the previous post, [Chatbot with Botpress](https://blog.duyet.net/2017/01/botpress.html#.WIarsRJ97_g), you already have a bot skeleton in a few steps: a [fresh Messenger connection](https://blog.duyet.net/2017/01/botpress.html#KtniviMessenger) with a Persistent Menu, a Getting Started message, a first look at postback, auto response, and the botpress-analytics module for stats.

At the base, the bot listens for a command (a keyword) and replies. Below I show a simple way to program the bot, and how to make it smarter by combining it with a few AI service APIs (Wit.ai, Api.ai, and so on).

![](https://3.bp.blogspot.com/-GXx1lZwBtgg/WIbK6HLTO8I/AAAAAAAAimw/B9qbrjjIQIMC2CxXk1O-xqYAbTMOe4rogCLcB/s1600/screenshot-ui.png)

Part 1 again: [Chatbot with Botpress - Part 1: Init a Chatbot](https://blog.duyet.net/2017/01/botpress.html#.WJP5QxJ97_g)

## Simple Hello World

OK, start by opening `index.js`

```js
module.exports = function (bp) {
  bp.middlewares.load()
}
```

Line 1: `bp` is the global context object. From `bp` you can reach every botpress feature and module API.
Line 2: Botpress uses middlewares to handle incoming and outgoing messages (or interactions). More on the middleware page [here](https://docs.botpress.io/middlewares.html).

Now add this to `index.js`:

```js
module.exports = function (bp) {
  bp.middlewares.load()

  bp.hear('hello ku', (event) => {
    // Capture 'hello ku'
    bp.messenger.sendText(event.user.id, 'Hello world!') // Response
  })
}
```

Restart the Botpress server.
Here I hardcoded it. The bot listens for the string "hello ku" and replies "Hello world!". This is only a basic example. The [hear](https://docs.botpress.io/core-reference.html) middleware is actually very useful.

[![](https://1.bp.blogspot.com/--v33owHOC6Y/WIa2ZvmliqI/AAAAAAAAik4/EmA8Lc7XAgMAHGUHanOBtLs3uixdIlN1ACKgB/s640/Screenshot_2017-01-24-09-03-08-630_com.facebook.orca.png)](https://1.bp.blogspot.com/--v33owHOC6Y/WIa2ZvmliqI/AAAAAAAAik4/EmA8Lc7XAgMAHGUHanOBtLs3uixdIlN1ACKgB/s1600/Screenshot_2017-01-24-09-03-08-630_com.facebook.orca.png)

## Hello world, a bit less dumb

Now I want the bot, every time it hears "hello", to greet me back with my first name (`first_name`).

```js
module.exports = function (bp) {
  bp.middlewares.load()

  bp.hear(/hello/i, (event, next) => {
    // We use a regex instead of a hardcoded string
    const first_name = event.user.first_name

    bp.messenger.sendText(event.user.id, 'Hello, ' + first_name, {
      typing: true,
    })
  })
}
```

- In `hear`, I no longer use a hardcoded string. I use a regex. Any message that contains "hello" calls the callback.
- The `event.user` object holds everything about the user. I use it to reply with the user's own name.
- The third argument of `sendText`, `{ typing: true }`, makes Messenger show a typing effect. It looks more real.

[![](https://4.bp.blogspot.com/-8vdkgAPplng/WIa4MtxfARI/AAAAAAAAilM/Ux0PKCpmXHoBui9hYc7fuO6busO4iJIaQCKgB/s640/Screenshot_2017-01-24-09-12-24-681_com.google.android.apps.photos.png)](https://4.bp.blogspot.com/-8vdkgAPplng/WIa4MtxfARI/AAAAAAAAilM/Ux0PKCpmXHoBui9hYc7fuO6busO4iJIaQCKgB/s1600/Screenshot_2017-01-24-09-12-24-681_com.google.android.apps.photos.png)

## Messenger Quick Reply

Quick Reply is a Messenger feature. Instead of typing, the user can pick a word from a menu. Declare `quick_replies` like this:

```js
module.exports = function (bp) {
  bp.middlewares.load()

  bp.hear(/hello/i, (event, next) => {
    // We use a regex instead of a hardcoded string
    const first_name = event.user.first_name
    console.log('==========', event.user)

    bp.messenger.sendText(event.user.id, 'Hello, ' + first_name, {
      typing: true,
    })
  })

  bp.hear(/help/i, (event, next) => {
    const options = {
      quick_replies: [
        {
          content_type: 'text',
          title: 'Đẹp',
          payload: 'HELP_OPTION_1',
        },
        {
          content_type: 'text',
          title: 'Rất đẹp',
          payload: 'HELP_OPTION_2',
        },
      ],
      typing: true,
      waitRead: true, // `waitDelivery` or `waitRead` options
    }

    const text = 'Duyệt có đẹp trai không?'
    bp.messenger.sendText(event.user.id, text, options).then(() => {
      // Do `waitRead` nên nội dung trong đây sẽ được thực thi khi user read.
    })
  })
}
```

[![](https://1.bp.blogspot.com/-W7vlccclv-A/WIa9BT5alwI/AAAAAAAAil0/cGrnqfmlv_U-n2xJhOzgcZiZ9u9Oa0qDACKgB/s640/Screenshot_2017-01-24-09-32-42-123_com.facebook.orca.png)](https://1.bp.blogspot.com/-W7vlccclv-A/WIa9BT5alwI/AAAAAAAAil0/cGrnqfmlv_U-n2xJhOzgcZiZ9u9Oa0qDACKgB/s1600/Screenshot_2017-01-24-09-32-42-123_com.facebook.orca.png)

## Messenger Attachments

Messenger can send attachments in 4 formats: `'audio'`, `'file'`, `'image'` or `'video'`

```js
module.exports = function (bp) {
  bp.middlewares.load()

  bp.hear(/meo/i, (event) => {
    const type = 'image' // 'audio', 'file', 'image' or 'video'
    const img_url = 'https://avatars0.githubusercontent.com/u/5009534?v=3&s=460'
    bp.messenger.sendAttachment(event.user.id, type, img_url)
  })
}
```

The third argument is the `url` of the attachment.

[![](https://2.bp.blogspot.com/-cgMBrsS0v3E/WIa-rbq68cI/AAAAAAAAimE/0-05L5gKka8GI3qmJjjq20DrekMWIPjjwCKgB/s640/Screenshot_2017-01-24-09-40-29-234_com.facebook.orca.png)](https://2.bp.blogspot.com/-cgMBrsS0v3E/WIa-rbq68cI/AAAAAAAAimE/0-05L5gKka8GI3qmJjjq20DrekMWIPjjwCKgB/s1600/Screenshot_2017-01-24-09-40-29-234_com.facebook.orca.png)

## Messenger Templates

[Facebook supports many message templates](https://developers.facebook.com/docs/messenger-platform/send-api-reference/templates). For example:

1. [Button Template](https://developers.facebook.com/docs/messenger-platform/send-api-reference/button-template)
2. [Generic Template](https://developers.facebook.com/docs/messenger-platform/send-api-reference/generic-template)
3. [List Template](https://developers.facebook.com/docs/messenger-platform/send-api-reference/list-template)
4. [Receipt Template](https://developers.facebook.com/docs/messenger-platform/send-api-reference/receipt-template)
5. [Airline Bording Pass](https://developers.facebook.com/docs/messenger-platform/send-api-reference/airline-boardingpass-template)
6. [Airline Checkin](https://developers.facebook.com/docs/messenger-platform/send-api-reference/airline-checkin-template)
7. [Airline Itinerary](https://developers.facebook.com/docs/messenger-platform/send-api-reference/airline-itinerary-template)
8. [Airline Flight Update](https://developers.facebook.com/docs/messenger-platform/send-api-reference/airline-update-template)

To use them, declare the template exactly as in Facebook's [docs](https://developers.facebook.com/docs/messenger-platform/send-api-reference/templates). For example:

```js
bp.hear(/duyetdev/i, (event) => {
  const payload = {
    template_type: 'button',
    text: 'duyetdev profile',
    buttons: [
      {
        type: 'web_url',
        url: 'https://duyet.net',
        title: 'duyet.net',
      },
      {
        type: 'web_url',
        url: 'https://duyet.net',
        title: 'Profile',
      },
      {
        type: 'web_url',
        url: 'https://facebook.com/duyetdev',
        title: 'Facebook',
      },
    ],
  }

  bp.messenger.sendTemplate(userId, payload, { typing: true })
})
```

[![](https://4.bp.blogspot.com/-uw8VgTCx_n0/WIbDuJ6D-ZI/AAAAAAAAimg/gi7ug_nLreYFnbTCj5pPSxqr1ofyLvYfACK4B/s640/Screenshot_2017-01-24-09-59-12-331_com.facebook.orca.png)](https://4.bp.blogspot.com/-uw8VgTCx_n0/WIbDuJ6D-ZI/AAAAAAAAimg/gi7ug_nLreYFnbTCj5pPSxqr1ofyLvYfACK4B/s1600/Screenshot_2017-01-24-09-59-12-331_com.facebook.orca.png)

## Closing

A chatbot should not only reply to keywords. It should also understand what the person means when they write the same thing in different ways. Next we make the little ahihi "smarter" by combining it with NLP service APIs, so we can get context, objects, and so on from the user's message.

If I have time I will write a post on building a model so the bot can read and reply at a basic level.

Part 1: [Chatbot with Botpress - Part 1: Init a Chatbot](https://blog.duyet.net/2017/01/botpress.html)

## References

1. [Nodejs - Chatbot with Botpress](https://blog.duyet.net/2017/01/botpress.html)
2. [Botpress Advanted Topics](https://docs.botpress.io/advanced-topics.html)
3. [Botpress Messenger](https://github.com/botpress/botpress-messenger)
4. [Messenger Platform - Facebook Developers](https://developers.facebook.com/docs/messenger-platform).
