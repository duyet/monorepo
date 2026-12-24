---
title: "How one developer just broke Node, Babel and thousands of projects in 11 lines of JavaScript"
description: "A developer just caused a wave of failures in Node, Babel, and thousands of other projects. With only 11 lines of JavaScript."
---

A developer just caused a wave of failures in Node, Babel, and thousands of other projects. With only 11 lines of JavaScript.

A big incident in the Node.js world. A developer named [Koçulu](https://github.com/azer) owned an npm package called [Kik](https://github.com/starters/kik).
A company also named [kik](https://www.kik.com/) showed up. Kik's representative asked Koçulu to rename kik. He refused. Kik then had lawyers step in with the npm admins.

Koçulu was unhappy with npm's decision and decided to unpublish all [250 of his packages](https://ahihi.club/kXEkHL). Unfortunately one of them was [left-pad](https://github.com/azer/left-pad), only 11 lines of JavaScript (source below). It pads a string with spaces on the left. Thousands of large projects (including Node, Babel, and others) depend on this package.

With [left-pad](https://github.com/azer/left-pad) unpublished from npm, those thousands of projects fail when they install dependencies. left-pad was downloaded 2,486,696 times in the past month.

People can still install the unpublished packages directly from GitHub.

```javascript
module.exports = leftpad;

function leftpad (str, len, ch) {
  str = String(str);

  var i = -1;

  if (!ch && ch !== 0) ch = ' ';

  len = len - str.length;

  while (++i < len) {
    str = ch + str;
  }

  return str;
}
```

### References

- [How one developer just broke Node, Babel and thousands of projects in 11 lines of JavaScript](http://www.theregister.co.uk/2016/03/23/npm_left_pad_chaos/)
- [A discussion about the breaking of the Internet](https://medium.com/@mproberts/a-discussion-about-the-breaking-of-the-internet-3d4d2a83aa4d#.baitcblji) | Medium
- [I’ve Just Liberated My Modules](https://medium.com/@azerbike/i-ve-just-liberated-my-modules-9045c06be67c#.l27mzwavf) | Medium
- [left-pad npm](https://twitter.com/search?f=tweets&vertical=default&q=left-pad%20npm&src=typd) | Twitter Search
