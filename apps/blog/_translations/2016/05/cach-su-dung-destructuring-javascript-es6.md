---
title: How to Use Destructuring in JavaScript ES6
description: "Destructuring is new in JavaScript ES6. It extracts data, including nested data, from an array or an object."
---

Destructuring is new in JavaScript ES6. It extracts data, including nested data, from an array or an object.

![](https://2.bp.blogspot.com/-6CbJccfAv4A/V0fdpvOadvI/AAAAAAAAWEM/Z7TwERT_aAgcV-HfBQZfq-yXOCOBqomtQCK4B/s1600/es6-destructuring.png)

## 1. Object destructuring

```js
const obj = { first: 'Jane', last: 'Doe' }
const { first: f, last: l } = obj
// f = 'Jane'; l = 'Doe'

// {prop} is short for {prop: prop}
const { first, last } = obj
// first = 'Jane'; last = 'Doe'
```

## 2. Array destructuring

Pull values out of an array.

```js
const iterable = ['a', 'b']
const [x, y] = iterable
// x = 'a'; y = 'b'
```

Destructuring also handles a return value.

```js
const [all, year, month, day] = /^(\d\d\d\d)-(\d\d)-(\d\d)$/.exec('2999-12-31')
```

## 3. When you need destructuring

Basically, destructuring shows up in a few places:

```js
// Khai báo giá trị
const [x] = ['a'];
let [x] = ['a'];
var [x] = ['a'];

// Gán giá trị
[x] = ['a'];

// Định nghĩa các tham số
function f([x]) { ··· }
f(['a']);
```

With a `for-of` loop:

```js
const arr1 = ['a', 'b']
for (const [index, element] of arr1.entries()) {
  console.log(index, element)
}
// Output:
// 0 a
// 1 b

const arr2 = [
  { name: 'Duyệt', age: 21 },
  { name: 'Hoa', age: 19 },
]
for (const { name, age } of arr2) {
  console.log(name, age)
}
// Output:
// Duyệt 21
// Hoa 19
```

## 4. Patterns

A few patterns that go further with this:

#### 4.1 Pick what you need

Pull only the object values you need.

```js
const { x: x } = { x: 7, y: 3 } // x = 7

// Array
const [x, y] = ['a', 'b', 'c'] // x='a'; y='b';

// Hoặc khó hơn, và "sâu" hơn như thế này
const obj = { a: [{ foo: 123, bar: 'abc' }, {}], b: true }
const {
  a: [{ foo: f }],
} = obj // f = 123
```

#### 4.2 Object patterns coerce values to objects

This pattern coerces the source value (the right-hand side) into an object first. Hard to explain, so look at the example below<br />

```js
const { length: len } = 'abc' // len = 3
const { toString: s } = 123 // s = Number.prototype.toString
```

#### 4.3 Array patterns work with iterables

```js
// Strings are iterable:
const [x, ...y] = 'abc' // x='a'; y=['b', 'c']
```

#### 4.4 Use it with a generator function (yield)

```js
function* allNaturalNumbers() {
  for (let n = 0; ; n++) {
    yield n
  }
}

const [x, y, z] = allNaturalNumbers() // x=0; y=1; z=2
```

#### 4.5 Default values

```js
const [x = 3, y] = [] // x = 3; y = undefined
const { foo: x = 3, bar: y } = {} // x = 3; y = undefined
const [x = 1] = [undefined] // x = 1
const { prop: y = 2 } = { prop: undefined } // y = 2

const [x = 3, y = x] = [] // x=3; y=3
const [x = 3, y = x] = [7] // x=7; y=7
const [x = 3, y = x] = [7, 2] // x=7; y=2

// Khó hơn
const [{ prop: x } = {}] = []
```

#### 4.6 Skip a slot

```js
const [, , x, y] = ['a', 'b', 'c', 'd'] // x = 'c'; y = 'd'
```

#### 4.7. Load a Node.js module

```js
const { Loader, main } = require('toolkit/loader')
```

## 5. References

- [http://exploringjs.com/es6/ch_destructuring.html](http://exploringjs.com/es6/ch_destructuring.html)
- [https://gist.github.com/mikaelbr/9900818](https://gist.github.com/mikaelbr/9900818)
