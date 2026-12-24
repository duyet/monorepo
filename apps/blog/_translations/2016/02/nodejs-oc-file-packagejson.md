---
title: "Read package.json in Node.js"
description: "Reading package.json lets you pull project info such as the project name, version, the package list, and more."
---

Reading package.json lets you pull project info such as the project name, version, the package list, and more.

![](https://1.bp.blogspot.com/-bt9C6eXcBa8/VrGqjAbhpKI/AAAAAAAAPCs/1wKZ1nusi3A/s400/npm-the-guide-13-638.jpg)
Image: slideshare

There are many ways to get the contents of package.json directly.
package.json is a meta JSON file that holds project info. The simplest and fastest way is Node's require. require can load a JSON file into a variable in JS.

```js
var pkg = require('./package.json')
console.log(pkg.version)
console.log(pkg.name)
```
