---
title: Optimizing Javascript with the Google Closure Compiler
description: "Closure Compiler is a Google project that makes Javascript load and run faster. It does not compile Javascript to machine code. It compiles Javascript to better Javascript, rewriting it to be as optimized as possible without changing the result."
---

[Closure Compiler](https://developers.google.com/closure/compiler/) is a Google project that makes Javascript load and run faster. It does not compile Javascript to machine code. It compiles Javascript to better Javascript. It rewrites Javascript to be as optimized as possible without changing the result.

Closure reads Javascript, collects stats, removes dead code, checks variables and how they relate, whether the types make sense, then rewrites and compresses as far as it can.

[![](https://2.bp.blogspot.com/-XJmHynlIbNA/V9jI1Lbj5hI/AAAAAAAAduA/igD5n31EEUcfvwq_Y06IX2cPgsuoEKxZQCK4B/s320/image00.png)](https://blog.duyet.net/2016/09/toi-uu-hoa-javascript-voi-google-closure.html)
Closure is shipped in these forms:

- A command line tool (Java)
- An online tool. Paste code in and get the result immediately: [https://closure-compiler.appspot.com/home ](http://saveto.co/y2JGR5)
- [A RESTful API](https://developers.google.com/closure/compiler/docs/gettingstarted_api?csw=1).
- Build systems: [a plugin for Webpack or Gulp](http://saveto.co/uRbdqp)

![](https://2.bp.blogspot.com/-Vt2-0KTh03o/V9jKPy7cOhI/AAAAAAAAduM/V1eWOzLo9pMSuSNHd2ccFhHtygyj4Ys2gCK4B/s1600/Screenshot%2Bfrom%2B2016-09-14%2B10-33-05.png)

The web service UI

## closure-compiler-js

closure-compiler-js is a project that runs closure-compiler (Java) from Javascript. Install closure-compiler-js with npm.

```
npm install --save google-closure-compiler-js
```

By default Closure can turn ES6 into ES5 and optimize the code.

```js
const compile = require('google-closure-compiler-js').compile

const flags = {
  jsCode: [{ src: 'const x = 1 + 2;' }],
}
const out = compile(flags)
console.info(out.compiledCode) // will print 'var x = 3;\n'
```

### Webpack

Configure webpack like this:

```js
const ClosureCompiler = require('google-closure-compiler-js').webpack
const path = require('path')

module.exports = {
  entry: [path.join(__dirname, 'app.js')],
  output: {
    path: path.join(__dirname, 'dist'),
    filename: 'app.min.js',
  },
  plugins: [
    new ClosureCompiler({
      options: {
        languageIn: 'ECMASCRIPT6',
        languageOut: 'ECMASCRIPT5',
        compilationLevel: 'ADVANCED',
        warningLevel: 'VERBOSE',
      },
    }),
  ],
}
```

## References

There are quite a few more features and flags, such as angularPass, polymerPass, rewritePolyfills, and more.

- Closure Compiler - [https://developers.google.com/closure/compiler/](https://developers.google.com/closure/compiler/)
- Work through the [Application Hello World](https://developers.google.com/closure/compiler/docs/gettingstarted_app).
- Closure Source Code - [https://github.com/google/closure-compiler](https://github.com/google/closure-compiler)
- Closure Compiler JS - [https://github.com/google/closure-compiler-js](https://github.com/google/closure-compiler-js)
