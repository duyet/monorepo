---
title: Node.js v6.0.0 Is Out
description: "Node.js v6.0.0 is out."
---

Today, April 26, Node.js released [v6.0.0](https://nodejs.org/en/blog/release/v6.0.0/). Performance is better, modules load noticeably faster, and Buffer, the File System APIs, tests, and the docs all improved.

[![](https://3.bp.blogspot.com/-_fNbLVO5xXM/VyDN2wT51fI/AAAAAAAAT7o/XeHb_vlbC4AM85F9_UpRHBJhOhT0a2wNwCK4B/s640/Node-dot-js-796x398.jpg)](https://blog.duyet.net/2016/04/ra-mat-nodejs-v6.html)

Node.js v6.0.0 uses the V8 JavaScript engine and covers more than 93% of the [new ES6 features](https://blog.duyet.net/2016/04/es6.html). Right now Node.js v6 is a "Current" release, so you can upgrade today.

> New "Current" version line focuses on performance improvements, increased reliability and better security for its 3.5 million users - https://nodejs.org/en/blog/announcements/v6-release/

What is new in Node.js v6:

## Performance

- Modules load 4 times faster than Node.js v4
- V8 engine upgrade

## Security

- `Math.random` is hardened. See [http://v8project.blogspot.hu/2015/12/theres-mathrandom-and-then-theres.html](http://v8project.blogspot.hu/2015/12/theres-mathrandom-and-then-theres.html)
- A new Buffer API. Fewer bugs, fewer holes in your app.

## ES6 Features

As above, Node.js v6 supports 93% of the new ES6 features. You no longer need Babel to compile them first.

```
var x = [1, 2, 3, 4, 5]
var [y, z] = x
console.log(y) // 1
console.log(z) // 2
```

See also [What's new in ES6?](https://blog.duyet.net/2016/04/es6.html)

## Upgrade to Node.js v6

With nvm:

```
nvm install 6
```

Without nvm:

```
sudo npm install -g n # Cài n
sudo n latest # Install or activate the latest node release
```

## References

Node.js v6 does not officially become the LTS release until October this year.

- [https://blog.risingstack.com/whats-new-in-node-v6/](https://blog.risingstack.com/whats-new-in-node-v6/)
- [https://nodejs.org/en/blog/release/v6.0.0/](https://nodejs.org/en/blog/release/v6.0.0/)
