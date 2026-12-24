---
title: "JavaScript Weekly #4"
description: "React and ES6 are still the topics people care about. What is hot in this week's JavaScript Weekly?"
---

> **Note:** This is a historical post from 2016. Some links and content may be outdated.

React and ES6 are still the topics people care about. What is hot in this week's JavaScript Weekly?

[![](https://4.bp.blogspot.com/-mQxRpFMY0UM/V1wn05hGx3I/AAAAAAAAXiA/PUSZrt0AUoMEyGQbfmEbmJlhnEmBIp-5gCK4B/s1600/js-4.png)](https://blog.duyet.net/2016/06/javascript-weekly-4.html)

## [10 Lodash Features You Can Replace with ES6](https://www.sitepoint.com/lodash-features-replace-es6/?utm_source=duyetdev.com&utm_medium=saveto.co)

DAN PRINCE
Lodash is one of the most used packages, for numbers, arrays, lists, and more. If you are on ES6, you may not need Lodash anymore. ES6 is already strong enough to cover those jobs.

## [Building React Applications with Idiomatic Redux](http://saveto.co/Hm3a2V)

EGGHEAD
A series of 27 videos on building a React app with idiomatic Redux. Taught by the person who created Redux, Dan Abramov.

## [nbind: A Way to Combine C++ and JavaScript](http://saveto.co/lS87z1)

CHARTO
A library that lets Node.js use libraries written in C++.

## [What's The Smallest Subset of Characters To Run Any JS?](http://saveto.co/rxOPvy)

SYLVAIN POLLET-VILLARD
A mostly pointless, but geeky and fun, look at rendering characters via JavaScript using just a few underlying symbols.

[![](https://3.bp.blogspot.com/-Ld023bbHL_M/V1wk01ThbJI/AAAAAAAAXhk/KO4vd6f_S-INxBFASnIuDTln82dmGEfKQCK4B/s1600/Screenshot%2Bfrom%2B2016-06-11%2B21-47-36.png)](https://3.bp.blogspot.com/-Ld023bbHL_M/V1wk01ThbJI/AAAAAAAAXhk/KO4vd6f_S-INxBFASnIuDTln82dmGEfKQCK4B/s1600/Screenshot%2Bfrom%2B2016-06-11%2B21-47-36.png)

## [Regular Expressions in JavaScript](http://saveto.co/UXWCj6)

KEVIN YANK

A good, detailed post on regular expressions in JavaScript.

```javascript
var theString = "test1 Test2 TEST3";
theString.search(/Test[0-9]+/); // 6
```

## [is.js: A Simple Yet Extensible Predicate Library CODE ](http://saveto.co/iHMK6K)

A library with a lot of methods for checking the type of a value in JavaScript. Works in the browser and in Node.js.

```javascript
const is = require( '@pwn/is' )

is.array( [] ) // true
is.not.integer( 0 ) // false
is.propertyDefined( { foo : { bar : 0 } } , 'foo.bar' ) // true
is.equal( [ 1 , [ 2 , 3 ] ] , [ 1 , [ 2 , 3 ] ] ) // false
is.deepEqual( [ 1 , [ 2 , 3 ] ] , [ 1 , [ 2 , 3 ] ] ) // true
```

---

Saveto: [http://saveto.co/t/js-weekly-4](http://saveto.co/t/js-weekly-4)
Follow the JavaScript Weekly series: [http://saveto.co/javascript-weekly](http://saveto.co/javascript-weekly)
