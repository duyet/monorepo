---
title: "function* and yield in JavaScript Generator Functions"
description: "function* declares a generator function and returns a Generator object. With this, a function can pause at any moment, wait for async work to finish, then keep going."
---

One thing every JavaScript and Node.js developer runs into is async programming, and [callback hell](https://callbackhell.com/) that is hard to control.

Luckily, function* is one of the new JavaScript features in [ECMAScript 2015](https://duyetdev-collections.github.io/es6features/) (6th Edition, or ES6 for short). function* declares a generator function and returns a [Generator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator) object. With this, a function can pause at any moment, wait for async work to finish, then keep going.

![](https://1.bp.blogspot.com/-OA0tvHhNN3o/VsiyjiJwLbI/AAAAAAAAQAo/IugUE3zNbrY/s1600/generator-function.png)

## What is a generator function?

A generator function is a function that can pause before it finishes, and resume at another time.

## Syntax

```js
function* name([param[, param[, ... param]]]) {
   statements
}
```

- name: the function name.
- param: the function's input parameters, up to 255 parameters.
- statements: the function body.

The function does not run immediately when you call it. Instead the generator function returns an iterator, like a cursor in a loop. After the iterator's `next()` is called, the generator function runs until it hits the first `yield`. Yield returns a value to the iterator and pauses. The generator only ends when there is nothing left to yield.

## Example

That is a lot of talk. The next example is easier. The function below creates an incrementing ID, each time next is called.

```js
function* id_maker() {
  var index = 0
  while (index < 3) yield index++
}

var gen = id_maker()

console.log(gen.next().value) // 0
console.log(gen.next().value) // 1
console.log(gen.next().value) // 2
console.log(gen.next().value) // undefined
```

`yield` is called 3 times in the while loop, so the 4th call logs undefined.

In the example above, `gen.next()` returns an object with 2 properties, `value` and `done`. To check whether another `next()` is still possible, check `done`.

```js
console.log(gen.next()) // { value: 0, done: false }
```

`yield` can only return a value. To return another function, use `yield*`.

```js
function* anotherGenerator(i) {
  yield i + 1
  yield i + 2
  yield i + 3
}

function* generator(i) {
  yield i
  yield* anotherGenerator(i)
  yield i + 10
}

var gen = generator(10)

console.log(gen.next().value) // 10
console.log(gen.next().value) // 11
console.log(gen.next().value) // 12
console.log(gen.next().value) // 13
console.log(gen.next().value) // 20
```

## Closing

Generator functions are one of the most useful features in ES6. Node.js has the [co](https://github.com/tj/co) module, and the [koa](https://github.com/koajs/koa) framework (treated as the next generator framework for Node.js) makes very good use of it.

yield is also used to flatten JavaScript's messy callbacks, and to flatten promises. A lot of people still get stuck on that when they start with Node.js. I will write a guide later.

**Update note (2025)**: Today, `async/await` (released in ES2017) is the standard way to handle async work, and it replaces most uses of generators. Generators are still useful for iterators, lazy evaluation, and other advanced patterns.
Node.js 0.12 and up already supports generator functions. On node v0.12 you need the `--harmony` flag to use yield/function\*. Node 4.0 and up does not need it. (Note: this post is from 2016. Current Node.js 20+ supports generators natively, with no extra config.)

```bash
node --harmony ./app.js
```

References:

- [Write "Synchronous" Node.js Code with ES6 Generators](https://eladnava.com/write-synchronous-node-js-code-with-es6-generators/)
- [function\* - Mozilla Developer Network](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*)
- [Callback Hell](https://callbackhell.com/)
- [Generators in Node.js: Common Misconceptions and Three Good Use Cases - Strongloop](https://strongloop.com/strongblog/how-to-generators-node-js-yield-use-cases/)
- [ECMAScript 2015 features](https://duyetdev-collections.github.io/es6features)
