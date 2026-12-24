---
title: "Botpress, Part 1: Init a Chatbot"
description: "Botpress is often compared to WordPress for chatbots. It is written in Node, simple to install, managed from a web UI, and built as modules. Botpress cuts dev time by a lot."
---

I see Node.js used a lot for chatbots (Slack, Messenger, and so on). A lot of chatbot frameworks have shown up. I found Botpress pretty interesting, easy to use, and easy to extend.

[Botpress](https://botpress.io/?ref=duyetdev.com) is often compared to WordPress for chatbots. It is written in Node, simple to install, managed from a web UI, and built as modules. Botpress cuts dev time by a lot.

<div>
  <video autoplay="" controls="" loop="" width="100%">
    <source src="https://botpress.io/video/video_0.mp4" type="video/mp4"></source>
    Your browser does not support HTML5 video.
  </video>
</div>

- Homepage: [https://botpress.io](https://botpress.io/)
- Part 2: [Chatbot with Botpress - Part 2: Coding](https://blog.duyet.net/2017/01/botpress-p2.html)

## Install and init the bot

Install botpress with npm:

```
$ sudo npm install -g botpress
```

Create a bot directory

```
mkdir ahihi-bot && cd ahihi-bot
botpress init
```

[![](https://1.bp.blogspot.com/-E3jFFQUIYCs/WIYM0StyBTI/AAAAAAAAihE/voCjyxjUDMcfR7dIoMfX7bdbLnaoaOASQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B21-01-28.png)](https://1.bp.blogspot.com/-E3jFFQUIYCs/WIYM0StyBTI/AAAAAAAAihE/voCjyxjUDMcfR7dIoMfX7bdbLnaoaOASQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B21-01-28.png)

Start the UI with `$ botpress start`

[![](https://4.bp.blogspot.com/--N0pR5TcpI4/WIYgVGrHLCI/AAAAAAAAihU/gdwjMsbsx2c5LyHLYFn9Wp6JZN2tDeSIgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B22-23-38.png)](https://4.bp.blogspot.com/--N0pR5TcpI4/WIYgVGrHLCI/AAAAAAAAihU/gdwjMsbsx2c5LyHLYFn9Wp6JZN2tDeSIgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B22-23-38.png)

This holds a lot of info about my bot. Right now the bot has nothing. There are two ways to add features:

1. Install and configure a module.
2. Code :)

Under the dashboard it also shows modules you can "plug" into the bot. Click Install to install and configure one.

## Connect to Messenger

I want Ahihi Bot to chat and interact on Messenger, so I connect it with the botpress-messenger module.

There are two ways to install. One is npm, then restart the UI:

```
npm install --save botpress-messenger
```

I use the second way: install straight from the dashboard UI. Find and choose Install botpress-messenger.

[![](https://1.bp.blogspot.com/-M4qO1VGsQug/WIYnN9tdP0I/AAAAAAAAih0/vSRnvehsR74NymJkah4zNkAeOo-7vKvVwCK4B/s1600/Untitled%2Bdrawing%2B%25283%2529.png)](https://1.bp.blogspot.com/-M4qO1VGsQug/WIYnN9tdP0I/AAAAAAAAih0/vSRnvehsR74NymJkah4zNkAeOo-7vKvVwCK4B/s1600/Untitled%2Bdrawing%2B%25283%2529.png)
After it installs, Messenger shows up in the left menu like this:

[![](https://1.bp.blogspot.com/-ZkaxhY2dQ5Y/WIYpKEZQcbI/AAAAAAAAih8/i-d53OmXtWgX_sh8zHjmcmR73Eyw19b8wCLcB/s1600/Untitled%2Bdrawing%2B%25284%2529.png)](https://1.bp.blogspot.com/-ZkaxhY2dQ5Y/WIYpKEZQcbI/AAAAAAAAih8/i-d53OmXtWgX_sh8zHjmcmR73Eyw19b8wCLcB/s1600/Untitled%2Bdrawing%2B%25284%2529.png)

Then create a Fanpage and configure Messenger:

[![](https://4.bp.blogspot.com/-iRUJd2KTFPw/WIYpf7mPwDI/AAAAAAAAiiA/C70RgIQmNb0WTQ6SYJOoYuFHPjxKCgX4gCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-03-39.png)](https://4.bp.blogspot.com/-iRUJd2KTFPw/WIYpf7mPwDI/AAAAAAAAiiA/C70RgIQmNb0WTQ6SYJOoYuFHPjxKCgX4gCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-03-39.png)

You can figure out how to create a Fanpage. It is pretty easy.
To create an app for the bot, go to Facebook Developer and create a new FB App: [https://developers.facebook.com/](https://developers.facebook.com/)

[![](https://3.bp.blogspot.com/-fHZ4dUl8F-8/WIYqJ4Ij7HI/AAAAAAAAiiI/6LcCzSVdnzsDbOhMlVjcGMmejIZFCJ-TwCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-06-38.png)](https://3.bp.blogspot.com/-fHZ4dUl8F-8/WIYqJ4Ij7HI/AAAAAAAAiiI/6LcCzSVdnzsDbOhMlVjcGMmejIZFCJ-TwCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-06-38.png)

Copy the App ID and App Secret. Then open Messenger (left column), pick the Page, and get the Access Token:

[![](https://4.bp.blogspot.com/-Tqat_6j0XwM/WIYrs9mVlwI/AAAAAAAAiiU/EFTdreiGffEsrnadbyeDgDEchj6qpz-BQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-13-26.png)](https://4.bp.blogspot.com/-Tqat_6j0XwM/WIYrs9mVlwI/AAAAAAAAiiU/EFTdreiGffEsrnadbyeDgDEchj6qpz-BQCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-13-26.png)

For local code we use ngrok. Tick Use ngrok.

## Save & Connect

[![](https://4.bp.blogspot.com/-brOoSCiXfSw/WIYtHtM77bI/AAAAAAAAiic/YQQOX7gEBosWiovhV2qjZg117CMWhqDqQCLcB/s1600/Untitled%2Bdrawing%2B%25285%2529.png)](https://4.bp.blogspot.com/-brOoSCiXfSw/WIYtHtM77bI/AAAAAAAAiic/YQQOX7gEBosWiovhV2qjZg117CMWhqDqQCLcB/s1600/Untitled%2Bdrawing%2B%25285%2529.png)

Below that are a few options:

[![](https://1.bp.blogspot.com/-GEau4JQ4e_M/WIYt_N6YjgI/AAAAAAAAiig/MIhlD2cVWqg0wLSDVtOV9U17pJ2zpn-LgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-22-43.png)](https://1.bp.blogspot.com/-GEau4JQ4e_M/WIYt_N6YjgI/AAAAAAAAiig/MIhlD2cVWqg0wLSDVtOV9U17pJ2zpn-LgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B23-22-43.png)

- Display Get Started: show the Get Started button the first time someone chats with the bot. I will look at this more in a later example.
- Auto respond to GET_STARTED postback: reply automatically when the user taps Get Started above.
- Auto response: the auto-response text.
- Greeting text: the greeting text.
- Persistent menu: the navigation menu in Messenger. Two kinds:
  - Postback: a postback calls a matching function.
  - URL.

After a rough setup, save it and try a chat in Messenger. The options above look like this:

[![](https://2.bp.blogspot.com/-h7Zf7KRzyLQ/WIYy3MByfnI/AAAAAAAAii0/T50EcqbGBw8K0eAh43Q25sTJQzocT2VYQCLcB/s1600/ahihi-options-chatbot.png)](https://2.bp.blogspot.com/-h7Zf7KRzyLQ/WIYy3MByfnI/AAAAAAAAii0/T50EcqbGBw8K0eAh43Q25sTJQzocT2VYQCLcB/s1600/ahihi-options-chatbot.png)

## Test bot

To check that the bot works, open Messenger and try chatting "BOT_LICENSE"

Something like:

[![](https://4.bp.blogspot.com/-30_3xgRxw24/WIaw0JOX1bI/AAAAAAAAikc/lHaxnvPdIWQ6eARB_VZP0NOFxLEPwIo_gCK4B/s640/Screenshot_2017-01-24-08-38-43-824_com.facebook.orca.png)](https://4.bp.blogspot.com/-30_3xgRxw24/WIaw0JOX1bI/AAAAAAAAikc/lHaxnvPdIWQ6eARB_VZP0NOFxLEPwIo_gCK4B/s1600/Screenshot_2017-01-24-08-38-43-824_com.facebook.orca.png)

## botpress-analytics

You already have a rough bot. I start coding in the next part. I will also mention a few useful modules. Botpress Analytics shows bot usage right on the dashboard, with a clear chart UI.

[![](https://3.bp.blogspot.com/-tTYYLFM0zYA/WIY00M0mSyI/AAAAAAAAijE/9Y3q9G7F_g8DcxBY0A6L5oHTYXqLvsgaACK4B/s640/%255Bahihi-bot%255D%2Banalytics.png)](https://3.bp.blogspot.com/-tTYYLFM0zYA/WIY00M0mSyI/AAAAAAAAijE/9Y3q9G7F_g8DcxBY0A6L5oHTYXqLvsgaACK4B/s1600/%255Bahihi-bot%255D%2Banalytics.png)

Analytics dashboard UI

[![](https://2.bp.blogspot.com/-0b3zg0i4HOI/WIY3KvyvXVI/AAAAAAAAijU/zlfRFTWIKJIdWKkDkmvJNVLc464wcs_LACK4B/s640/%255Bahihi-bot%255D%2Bbotpress-analytics-dashboard%2B%25283%2529.png)](https://2.bp.blogspot.com/-0b3zg0i4HOI/WIY3KvyvXVI/AAAAAAAAijU/zlfRFTWIKJIdWKkDkmvJNVLc464wcs_LACK4B/s1600/%255Bahihi-bot%255D%2Bbotpress-analytics-dashboard%2B%25283%2529.png)

[![](https://2.bp.blogspot.com/-6sixXbkvC_0/WIY3dShgPYI/AAAAAAAAijc/VWtGDUN3Bdo7eK8N4XwLmbzISTNxqXyOACK4B/s1600/%255Bahihi-bot%255D%2Bbotpress-analytics-dashboard%2B%25284%2529.png)](https://2.bp.blogspot.com/-6sixXbkvC_0/WIY3dShgPYI/AAAAAAAAijc/VWtGDUN3Bdo7eK8N4XwLmbzISTNxqXyOACK4B/s1600/%255Bahihi-bot%255D%2Bbotpress-analytics-dashboard%2B%25284%2529.png)

## References

- Github - [https://github.com/botpress/botpress](https://github.com/botpress/botpress)
- Botpress - Documentation: [https://docs.botpress.io](https://docs.botpress.io/)
- [Botpress Messenger - Get started](https://github.com/botpress/botpress-messenger#get-started)

## Closing

Botpress is pretty good. It lets you build a bot in a short time, and plug in a lot of features and a lot of platforms.

In the next post I focus on a Messenger chatbot: code so the bot can be smart, reply to user messages, receive and send images, show a menu-style response, look up a profile, and more.

Good luck. Questions go in the comments below.

Next, part 2: [Chatbot with Botpress - Part 2: Coding](https://blog.duyet.net/2017/01/botpress-p2.html)
