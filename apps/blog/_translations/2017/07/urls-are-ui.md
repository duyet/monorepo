---
title: URLs Are UI
description: "URLs are UI. I have heard this a lot, and for a long time. It is obvious, and I think it is completely right."
---

URLs are UI. I have heard this a lot, and for a long time. It is obvious, and I think it is completely right.

[![](https://2.bp.blogspot.com/-Be1T1kU3SNE/WXDK8fI25CI/AAAAAAAAmP8/hNT-xyX6Z6cwW1qoAEx6D3WaW5nYZ8vTQCK4BGAYYCw/s640/funny-newspaper-URL-job-application.jpg)](https://2.bp.blogspot.com/-Be1T1kU3SNE/WXDK8fI25CI/AAAAAAAAmP8/hNT-xyX6Z6cwW1qoAEx6D3WaW5nYZ8vTQCK4BGAYYCw/s1600/funny-newspaper-URL-job-application.jpg)

As [Jakob Nielsen said in 1999](https://www.nngroup.com/articles/url-as-ui/), and [Tim Berners-Lee](https://www.w3.org/Provider/Style/URI), a URL adds to the user experience. It is part of the UI, and it usually has these traits:

- a domain name that is easy to remember and easy to read
- a short URL
- a URL that is easy to type
- a URL that shows the site structure
- a URL that does not change over time
- ...

Most of the programmers I see skip this, or they do not care much about designing the URL.

## Shareable URL

An un-shareable URL. Say you share a URL, someone pastes it, and this is what they get: [https://duyet.net/result.php](https://duyet.net/result.php)

This is a search results page, and the URL has no params, because the result depends on what the user typed into the form before. The person you shared it with clicks it and the URL does not work. People who are not technical have a hard time sharing links like that.

A shareable URL is simple: [https://duyet.net/result.php?q=keyword](https://duyet.net/result.php?q=keyword)

## Genius URL

A Stack Overflow URL: [https://stackoverflow.com/users/4749668/van-duyet-le](https://stackoverflow.com/users/4749668/van-duyet-le)
I can see:

- The URL shows the site structure. I am on a user profile.
- The important part is the ID: 4749668. You can try [https://stackoverflow.com/users/4749668](https://stackoverflow.com/users/4749668) or [https://stackoverflow.com/u/4749668](https://stackoverflow.com/u/4749668). Both work. Even if the username changes, the URL still works through the fixed ID. The URL is also short and easy to recognize.
- Another example is a question link, [https://stackoverflow.com/questions/45210398/why-does-map-of-not-allow-null-keys-and-values](https://stackoverflow.com/questions/45210398/why-does-map-of-not-allow-null-keys-and-values). Even if the title changes, the link still works. You can share a shorter link by dropping the text at the end.

## URLs weren't a UX priority

Sometimes people do not prioritize the URL for the user experience. For example a URL that holds a token, or a URL built for the user's convenience.

Compare a OneDrive URL, [https://onedrive.live.com/?id=root&cid=1651FB17955FDADD](https://onedrive.live.com/?id=root&cid=1651FB17955FDADD), with Dropbox, [https://www.dropbox.com/home/Tailieu/python](https://www.dropbox.com/home/Tailieu/python)

Anyone who writes code can sympathize with the OneDrive URL. It makes the programming simpler and easier to manage. You just load the folder or file with the matching id. You do not have to wrestle with authentication checks the way Dropbox does.

## Closing

A URL is a pretty important part of the user experience. When you design, pay a little attention to your URLs. Keep them short, memorable, stable, and so on.

References

- [URL as UI](https://www.nngroup.com/articles/url-as-ui/)
- [URLs are UI](https://www.hanselman.com/blog/URLsAreUI.aspx)
- [Cool URIs don't change](https://www.w3.org/Provider/Style/URI)

(\*) image: http://themetapicture.com/the-times-before-the-url-shortener/
