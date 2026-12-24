---
title: 5 Tips for Better JavaScript Conditionals
description: "JavaScript makes you write a lot of conditionals (if ... else ...). Here are 5 tips for writing if/else faster and more cleanly."
---

JavaScript makes you write a lot of conditionals (if ... else ...). Here are 5 tips for writing if/else faster and more cleanly.

![](https://2.bp.blogspot.com/-RRyHHS4eNUw/W6PRc6rcpWI/AAAAAAAAzqM/FQvD9qNV-c4PuNUrvoSZnZfSqk2EdMZxwCLcBGAs/s1600/udpahiv8rqlemvz0x3wc.png)

## 1. Use Array.includes instead of a chain of equality checks (==)

Look at this example:

```js
// condition
function test(fruit) {
  if (fruit == 'apple' || fruit == 'strawberry') {
    console.log('red')
  }
}
```

At a glance, nothing is wrong. What happens when you add 50 more equality checks in a row?

You can rewrite the condition like this:

```javascript
function test(fruit) {
  // extract conditions to array
  const redFruits = ['apple', 'strawberry', 'cherry', 'cranberries']

  if (redFruits.includes(fruit)) {
    console.log('red')
  }
}
```

## 2. Less Nesting, Return Early

Less nesting, return early means: do not bury conditions inside each other. Return as soon as you can.

Take this:

```js
function test(fruit, quantity) {
  const redFruits = ['apple', 'strawberry', 'cherry', 'cranberries']

  // condition 1: fruit must has value
  if (fruit) {
    // condition 2: must be red
    if (redFruits.includes(fruit)) {
      console.log('red')

      // condition 3: must be big quantity
      if (quantity > 10) {
        console.log('big quantity')
      }
    }
  } else {
    throw 'No fruit!'
  }
}

// test results
test(null) // error: No fruits
test('apple') // print: red
test('apple', 20) // print: red, big quantity
```

One simple rule for that code: return as soon as you can.

```js
function test(fruit, quantity) {
  const redFruits = ['apple', 'strawberry', 'cherry', 'cranberries']

  if (!fruit) throw 'No fruit!' // condition 1: throw error early
  if (!redFruits.includes(fruit)) return // condition 2: stop when fruit is not red

  console.log('red')

  // condition 3: must be big quantity
  if (quantity > 10) {
    console.log('big quantity')
  }
}
```

## 3. Use default function parameters and destructuring

In the next snippet, ES5 made you check whether a function argument was null or undefined. That gets old.

```js
function test(fruit, quantity) {
  if (!fruit) return
  const q = quantity || 1 // if quantity not provided, default to one

  console.log(`We have ${q} ${fruit}!`)
}

//test results
test('banana') // We have 1 banana!
test('apple', 2) // We have 2 apple!
```

From ES6 on, you can set [default values for params](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters), like this:

```js
function test(fruit, quantity = 1) {
  // if quantity not provided, default to one
  if (!fruit) return
  console.log(`We have ${quantity} ${fruit}!`)
}

//test results
test('banana') // We have 1 banana!
test('apple', 2) // We have 2 apple!
```

You can also default `fruit`, like this: `function test(fruit = "unknown", quantity = 1) {...}`

What if `fruit` should be an object? Can you still give it a default?

```js
function test(fruit) {
  // printing fruit name if value provided
  if (fruit && fruit.name) {
    console.log(fruit.name)
  } else {
    console.log('unknown')
  }
}

//test results
test(undefined) // unknown
test({}) // unknown
test({ name: 'apple', color: 'red' }) // apple
```

In that example we print the fruit name when it exists, otherwise `'unknown'`. You can skip `fruit && fruit.name` with a default parameter and destructuring.

```js
// destructing - get name property only
// assign default empty object {}
function test({ name } = {}) {
  console.log(name || 'unknown')
}

//test results
test(undefined) // unknown
test({}) // unknown
test({ name: 'apple', color: 'red' }) // apple
```

When you only need `name` on the `fruit` object, destructure `{name}`, then use the `name` variable inside the function instead of `fruit.name`.

## 4. Use a Map or an object literal instead of switch

Next example: print fruit names from a color.

```js
function test(color) {
  // use switch case to find fruits in color
  switch (color) {
    case 'red':
      return ['apple', 'strawberry']
    case 'yellow':
      return ['banana', 'pineapple']
    case 'purple':
      return ['grape', 'plum']
    default:
      return []
  }
}

//test results
test(null) // []
test('yellow') // ['banana', 'pineapple']
```

Nothing there is wrong, but it is long and it tries too hard. I rewrite it a bit more cleanly:

```js
function test(color) {
  // use object literal to find fruits in color
  const fruitColor = {
    red: ['apple', 'strawberry'],
    yellow: ['banana', 'pineapple'],
    purple: ['grape', 'plum'],
  }

  return fruitColor[color] || []
}
```

You can also use a [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) from JavaScript ES2015 (it stores key-value pairs):

```js
function test(color) {
  // use Map to find fruits in color
  const fruitColor = new Map()
    .set('red', ['apple', 'strawberry'])
    .set('yellow', ['banana', 'pineapple'])
    .set('purple', ['grape', 'plum'])

  return fruitColor.get(color) || []
}
```

Another option is `Array.filter`:

```js
function test(color) {
  // use Array filter to find fruits in color
  const fruits = [
    { name: 'apple', color: 'red' },
    { name: 'strawberry', color: 'red' },
    { name: 'banana', color: 'yellow' },
    { name: 'pineapple', color: 'yellow' },
    { name: 'grape', color: 'purple' },
    { name: 'plum', color: 'purple' },
  ]

  return fruits.filter((f) => f.color == color)
}
```

## 5. Use Array.every and Array.some

One more tip. JavaScript has a lot of array helpers, and they cut a lot of lines. The example below checks whether every `fruit` is red:

```js
function test() {
  const fruits = [
    { name: 'apple', color: 'red' },
    { name: 'banana', color: 'yellow' },
    { name: 'grape', color: 'purple' },
  ]

  let isAllRed = true

  // condition: all fruits must be red
  for (let f of fruits) {
    if (!isAllRed) break
    isAllRed = f.color == 'red'
  }

  console.log(isAllRed) // false
}
```

Shorter, with `Array.every`:

```js
function test() {
  const fruits = [
    { name: 'apple', color: 'red' },
    { name: 'banana', color: 'yellow' },
    { name: 'grape', color: 'purple' },
  ]

  // condition: short way, all fruits must be red
  const isAllRed = fruits.every((f) => f.color == 'red')

  console.log(isAllRed) // false
}
```

`Array.some` checks whether at least one element matches a condition.

```js
function test() {
  const fruits = [
    { name: 'apple', color: 'red' },
    { name: 'banana', color: 'yellow' },
    { name: 'grape', color: 'purple' },
  ]

  // condition: if any fruit is red
  const isAnyRed = fruits.some((f) => f.color == 'red')

  console.log(isAnyRed) // true
}
```

Hope these tips make your JS cleaner. Translated from the original: https://scotch.io/tutorials/5-tips-to-write-better-conditionals-in-javascript
