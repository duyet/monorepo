---
title: Advanced console.log()
description: "If you write JavaScript or Node.js, you already know the console.* functions for debugging. Here are the useful, lesser-known ways to use them."
---

If you write JavaScript or Node.js, you already know the `console.*` functions for debugging.
Here are the useful, lesser-known ways to use them.

[![](https://1.bp.blogspot.com/-2tFGxZVRXY8/VznC82-aNtI/AAAAAAAAVLg/nL2_UJPqxrAG5BSQVhCjR3f-OpM8tESyQCK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B19-50-27.png)](https://blog.duyet.net/2016/05/console-log.html)
Open [https://saveto.co](https://saveto.co/) and press F12.

## console.\*

A quick recap of `console`. You can try these in the browser debugger (F12).

- `console.log()` prints a string, function, constant, array, object, and so on.
- `console.info()` is like console.log. It prints an information message.
- `console.error()` prints an error.
- `console.count()` prints how many times you called it with a given argument. Useful when you are debugging a loop.
- `console.clear()` wipes the browser console.
- `console.dir(obj)` shows every property of a JavaScript object.
- ...

## Style console.log with CSS

You can style a console message with CSS. Add a `%c` placeholder, then pass the CSS as the last argument. For example:

```js
var css =
  'background-color: #FFCC00; color: #FFF; font-weight: 700; padding: 10px'
console.log('%cTôi là Duyệt', css)
```

![](https://2.bp.blogspot.com/-B3qwRAK5OnM/VznFtqncUwI/AAAAAAAAVLs/7tqW2Ohn8YUdTGonlIptsWPJbL-9d_2nQCK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B20-04-41.png)

![](https://1.bp.blogspot.com/-qLUjlDkW9ss/VznOr0YGq3I/AAAAAAAAVM8/1ynNTWo_zq88Eu1mdssNC5awYH4sxyO-wCK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B20-43-26.png)

## Template strings

`console.*` also supports template strings.

```js
console.log("I'm %s and %s years old.", '@duyet', 20)
```

![](https://4.bp.blogspot.com/-LpnbNfzxwiw/VznOSwSB2XI/AAAAAAAAVMw/WJAQZy_oKWI8L31cUZKXs8qD3C0mF-WzQCK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B20-41-35.png)

## Draw a table with console.table()

Debugging a complicated array or object is not visual. `console.table()` prints the data as a table, right in the console.

```js
var people = [
  ['Van-Duyet', 'Le'],
  ['Kim', 'Ngan'],
  ['XYZ', 'ABC'],
]
console.table(people)
```

![](https://4.bp.blogspot.com/-I7T2ayjwuG0/VznHHbPnuOI/AAAAAAAAVL4/Xj38no2ytU0RFS364KRHOlSArAS7Ph2XgCK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B20-10-50.png)
You can sort the data in place.

Working with objects:

```js
var jobs = [
  { name: 'Lê Văn Duyệt', age: 20, job: 'Ăn hại' },
  { name: 'Lê Văn X', age: 20, job: 'Ăn ngủ' },
]
console.table(jobs)
```

![](https://1.bp.blogspot.com/-raB55lsLtiM/VznINa_YgeI/AAAAAAAAVME/PQe6-hMOsPwg_onUqUvDpiYF4L0VgtSMACK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B20-15-50.png)

## console.time()

`console.time` and `console.timeEnd` measure runtime, from the moment `console.time` runs until `console.timeEnd` finishes.

```js
console.time('Thời gian debug hàm X: ')
// do some thing ....
console.timeEnd('Thời gian debug hàm X: ')
// => Thời gian debug hàm X: : 15986.679ms
```

![](https://2.bp.blogspot.com/-2VW1YKzWB7w/VznJTuYYfqI/AAAAAAAAVMQ/u7tPZK_3UnUM-LkpBrrfHWiHn5R0btsIgCK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B20-20-15.png)

## Group messages with console.group

`console.group` folds messages into one inline group. For example:

```js
console.group('Todo')
console.log('Ngủ')

console.group('Ăn')
console.log('Bún bò')
console.log('Phở')
console.log('Chè')
console.log('...')
console.groupEnd()

console.log('Đi chơi')
console.groupEnd()
```

![](https://3.bp.blogspot.com/-ZPMJmH_7IZY/VznMKlSBbLI/AAAAAAAAVMc/AhIq2AqmPu4flHf2P_pBJ4VnNQw_gZ8mgCK4B/s1600/Screenshot%2Bfrom%2B2016-05-16%2B20-32-38.png)

## References

- [https://developer.mozilla.org/en-US/docs/Web/API/console](https://developer.mozilla.org/en-US/docs/Web/API/console)
- [Advanced Logging with the JavaScript Console](https://egghead.io/series/js-console-for-power-users)
