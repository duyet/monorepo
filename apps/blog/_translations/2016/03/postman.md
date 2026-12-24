---
title: "Postman"
description: "Postman is an app extension for working with APIs, especially REST, and it helps a lot with testing. It supports every HTTP method (GET, POST, PUT, DELETE, OPTIONS, HEAD, and more). Postman lets you save each use. It works for one person or a large team."
---

Postman is an app extension for working with APIs, especially REST, and it helps a lot with testing. It supports every HTTP method (GET, POST, PUT, DELETE, OPTIONS, HEAD, and more). Postman lets you save each use. It works for one person or a large team.

> **Note:** This post is from 2016. Postman has since become a standalone desktop app with many new features. The interface and some features may have changed since the original post.

[![](https://2.bp.blogspot.com/-_IT8xVlbJVQ/VvQgO2RgTmI/AAAAAAAASS4/xik1F1ISkUYBey672mAIh7uK0o4vvEJoA/s400/postman-logo%252Btext-320x132.png)](https://blog.duyet.net/2016/03/postman.html)

## Install

Go to [https://www.getpostman.com](https://www.getpostman.com/) or the Chrome Web Store.

## Use it

Using it is simple. Fill in the API URL, pick a method, and press Send.

Try the URL [https://duyet.net](https://duyet.net/) and see what happens.

[![](https://4.bp.blogspot.com/-La2xNxeYjtg/VvQhTkg-iKI/AAAAAAAASS8/-FheKuYZa08Z1Ds0fQDKhceLklGZmTpBA/s1600/Screenshot%2Bfrom%2B2016-03-25%2B00-17-20.png)](https://4.bp.blogspot.com/-La2xNxeYjtg/VvQhTkg-iKI/AAAAAAAASS8/-FheKuYZa08Z1Ds0fQDKhceLklGZmTpBA/s1600/Screenshot%2Bfrom%2B2016-03-25%2B00-17-20.png)

The result shows up below. The left column keeps a history of what you used.

### Authorization and headers

Postman supports authorization for APIs that require auth. It supports most auth methods.

Some APIs require request headers. You can set those on the Header tab.

![](https://1.bp.blogspot.com/-GVWBo-_Za48/VvQiSjTbBUI/AAAAAAAASTA/1fX2G9D-rvgg7ce9tOFyD_1_VeX2IWksg/s1600/Screenshot%2Bfrom%2B2016-03-25%2B00-21-10.png)

### Cookies and forbidden headers

Because of some policies, Chrome and XMLHttpRequest forbid sending these headers:

- Accept-Charset
- Accept-Encoding
- Access-Control-Request-Headers
- Access-Control-Request-Method
- Connection
- Content-Length
- Cookie
- Cookie2
- Content-Transfer-Encoding
- Date
- Expect
- Host
- Keep-Alive
- Origin
- Referer
- TE
- Trailer
- Transfer-Encoding
- Upgrade
- User-Agent
- Via

To use those headers, install [Postman Interceptor](https://chrome.google.com/webstore/detail/postman-interceptor/aicmkgpgakddgnaphhhpliifpcfhicfo) and follow the figure below.

![](https://4.bp.blogspot.com/-1JsE6oTzZok/VvQjaKPlp6I/AAAAAAAASTM/0BB75TR0P-g1urH5yadPy_Kg-3ri_vOLg/s1600/32.png)

## References

- [Sending Requests](https://www.getpostman.com/docs/requests) | Postman
- [Using the Interceptor to read and write cookies](http://blog.getpostman.com/2014/11/28/using-the-interceptor-to-read-and-write-cookies/) | Postman Blog
