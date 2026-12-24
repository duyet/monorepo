---
title: What's New in ES6?
description: "ES6 is the latest ECMAScript standard. It shipped in mid-2015 with a lot of new features JavaScript needed after years of fast growth. Which of those stand out?"
---

ES6 is the latest ECMAScript standard. It shipped in mid-2015 with a lot of new features JavaScript needed after years of fast growth. Which of those stand out?

[![](https://4.bp.blogspot.com/-oK1U8Mxh0do/VwKkWfHuhzI/AAAAAAAAS2M/nCj-Zc2r7XUmhdjn95pbhyjQ6ISXHYfww/s640/ecmascript6.png)](https://blog.duyet.net/2016/04/es6.html)

This post will not cover everything in ES6. I am writing down the new parts, and the good parts, that I actually ran into while using it. For the full changelog, [see this](http://es6-features.org/).

## let/const

ES6 adds a way to declare local variables ([block-scoped variables](http://es6-features.org/#BlockScopedVariables)). `let` declares a variable inside a block without touching the value in another block. `const` is for a variable whose value does not change. `let` only exists inside the block where you declared it.

```js
const koa = require('koa')
if (true) {
  let x = 1
  console.log(x) // in ra: "1"
}
console.log(x) // undefined x do x chỉ được khai báo trong khối lệnh if() { ... }
```

## Arrow

An arrow is a short way to write a function, using `=>`, the same idea as Java, C#, or CoffeeScript.

Create a function with an arrow: `param => returnValue`

```js
;(a, b) => a + b
;(a, b) => {
  return a + b
}
```

Useful for functional programming: `(functional programming) [1, 2].map(x => x * 2)`

```js
// Expression bodies
var odds = evens.map((v) => v + 1)
var nums = evens.map((v, i) => v + i)
var pairs = evens.map((v) => ({ even: v, odd: v + 1 }))

// Statement bodies
nums.forEach((v) => {
  if (v % 5 === 0) fives.push(v)
})

// Lexical this
var bob = {
  _name: 'Bob',
  _friends: [],
  printFriends() {
    this._friends.forEach((f) => console.log(this._name + ' knows ' + f))
  },
}
```

## Class

ES5 has no class. You describe objects with functions and prototypes. ES6 has classes, proper OOP.

```js
class SkinnedMesh extends THREE.Mesh {
  constructor(geometry, materials) {
    super(geometry, materials)

    this.idMatrix = SkinnedMesh.defaultMatrix()
    this.bones = []
    this.boneMatrices = []
    //...
  }
  update(camera) {
    //...
    super.update()
  }
  get boneCount() {
    return this.bones.length
  }
  set matrixType(matrixType) {
    this.idMatrix = SkinnedMesh[matrixType]()
  }
  static defaultMatrix() {
    return new THREE.Matrix4()
  }
}
```

## Enhanced Object Literals

Enhanced object literals shorten `foo: foo` inside an object. You used to write this:

```js
var obj = {};
obj.theProtoObj = theProtoObj;

var handler = function() { ... }
var obj = {
    handler: handler
};
```

Now you can collapse `handler: handler` down to `handler`:

```js
var obj = {
  // __proto__
  __proto__: theProtoObj,
  // Shorthand for ‘handler: handler’
  handler,
  // Methods
  toString() {
    // Super calls
    return 'd ' + super.toString()
  },
  // Computed (dynamic) property names
  ['prop_' + (() => 42)()]: 42,
}
```

## Exporting

ES6 changes the export syntax a bit.

```js
// Node.js (CommonJS) ES5
module.exports = 1
module.exports = { foo: 'bar' }
module.exports = ['foo', 'bar']
module.exports = function bar () {}

// ES6
export default 1
export default { foo: 'bar' }
export default ['foo', 'bar']
export default function bar () {}
```

```js
// ES5
module.exports.name = 'David'
module.exports.age = 25

// ES6
export var name = 'David'
export var age = 25
```

```js
// math/addition.js
function sumTwo(a, b) {
  return a + b
}
function sumThree(a, b, c) {
  return a + b + c
}
export { sumTwo, sumThree }
```

## Importing Modules

```js
// ES5
var _ = require('underscore');​

// ES6
import _ from 'underscore';
import { sumTwo, sumThree } from 'math/addition'
import {
  sumTwo as addTwoNumbers,
  sumThree as sumThreeNumbers,
} from 'math/addition'
import * as util from 'math/addition'
```

## Template Strings + Escaping Characters + Multi-line Strings

Template strings are easy to follow, same idea as C/C++ or Python. A template string is wrapped in backticks (`` ` ``).

```js
// Basic literal string creation
;`In JavaScript '\n' is a line-feed.` // Multiline strings
`In JavaScript this is
 not legal.`

// String interpolation
var name = 'Bob',
  time = 'today'
;`Hello ${name}, how are you ${time}?`

// Construct an HTTP request prefix is used to interpret the replacements and construction
POST`http://foo.org/bar?a=${a}&b=${b}
     Content-Type: application/json
     X-Credentials: ${credentials}
     { "foo": ${foo},
       "bar": ${bar}}`(myOnReadyStateChangeHandler)
```

Escaping characters: you do not have to care when a string mixes single and double quotes.

```js
// ES5
var text = 'This string contains "double quotes" which are escaped.'

// ES6
let text = `This string contains "double quotes" which are escaped.`
```

Multi-line strings:

```js
// ES5
var text = 'cat\n' + 'dog\n' + 'nickelodeon'
var text = ['cat', 'dog', 'nickelodeon'].join('\n')

// ES6
var text = `cat
  dog
  nickelodeon`
```

## Destructuring Assignment

```js
function multi_values() {
  return [1, 2, 3, 4, 5, 6]
}
// khi muốn gọi giá trị từ hàm trả về
;[x1, x2, , , x5, x6] = multi_values()
console.log(x6) // 6

var list = [1, 2, 3]
var [a, , b] = list // a = 1; b = 3
;[b, a] = [a, b] // a = 3; b = 1
```

## Default parameters

ES6 is smart about the arguments a function receives. It fills missing parameters, in order, with the defaults.

```js
function default1(x = 1, y = 2, z = 3) {
  console.log(x, y, z)
}
default1(5, 6) // 5 6 3
```

```js
function default2(x = 1, y = 2, z = 3) {
  console.log(x, y, z)
}
default2(undefined, 6, 7) // 1 6 7
```

## "..." for many parameters

In ES6, `...` defines a dynamic array when you pass arguments into a function.

```js
function three_dot1(...args) {
  console.log(args.length) // in ra "4"
  console.log(args) // in ra "1 2 3 4"
}
three_dot1(1, 2, 3, 4)
```

## For..Of

Like `for..in`, `for..of` loops over an iterator function or a generator function.

```js
let fibonacci = {
  [Symbol.iterator]() {
    let pre = 0,
      cur = 1
    return {
      next() {
        ;[pre, cur] = [cur, pre + cur]
        return { done: false, value: cur }
      },
    }
  },
}

for (var n of fibonacci) {
  // truncate the sequence at 1000
  if (n > 1000) break
  console.log(n)
}
```

## Generators

There is a detailed post on generator functions here: [function\* and yield in a JavaScript generator function](http://saveto.co/mdtehe)

## Unicode

ES6 supports Unicode better. You do not need an extra library. `RegExp` also takes a `u` flag for Unicode strings.

## Map + Set + WeakMap + WeakSet

Map, Set, WeakMap, and WeakSet are the usual tools in data-structure and algorithm code. For example:

```js
// Sets
var s = new Set()
s.add('hello').add('goodbye').add('hello')
s.size === 2
s.has('hello') === true

// Maps
var m = new Map()
m.set('hello', 42)
m.set(s, 34)
m.get(s) == 34

// Weak Maps
var wm = new WeakMap()
wm.set(s, { extra: 42 })
wm.size === undefined

// Weak Sets
var ws = new WeakSet()
ws.add({ data: 42 })
// Because the added object has no other references, it will not be held in the set
```

## Symbols

Object state uses a string to name an element of an array or object. Symbols exist so you can use them instead of a string. It is like `arr[:name]` in Ruby.

```js
var MyClass = (function() {

  // module scoped symbol
  var key = Symbol("key");

  function MyClass(privateData) {
    this[key] = privateData;
  }

  MyClass.prototype = {
    doStuff: function() {
      ... this[key] ...
    }
  };

  return MyClass;
})();

var c = new MyClass("hello")
c["key"] === undefined
```

## Closing

ES6 still has a lot of good features. I will write about those later.
More here: [https://github.com/duyet-collections/es6features](https://github.com/duyet-collections/es6features)
