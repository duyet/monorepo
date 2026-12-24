---
title: ES6 - Swap Two Variables Fast
description: "ES6 destructuring has quite a few uses. This trick swaps the values of two variables with it."
---

ES6 destructuring has quite a few uses. This trick swaps the values of two variables with it.

![](https://3.bp.blogspot.com/-ASmcHtbRZj4/V0fa2A-pCEI/AAAAAAAAWDs/AP5UfzkG1icZUj4TCv68Nr4hu5SK04zxACK4B/s1600/swap-es-duyetdev.com.png)

Put the two variables you want to swap into an array, then destructure them back into an array with the same names.

```js
;[a, b] = [b, a]
```

JavaScript understands that you want to swap the two variables, so it does not actually allocate an `[a, b]` array. That keeps the memory cost down.

See also: Chap. ["Destructuring"](http://exploringjs.com/es6/ch_destructuring.html) in "Exploring ES6"
