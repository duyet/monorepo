---
title: ES6 - Require a Function Parameter
description: "Function parameters in JavaScript are not actually required. JavaScript only checks a parameter when the function uses it. Sometimes you want callers to pass that argument. This trick uses ES6 default parameters to force it."
---

Function parameters in JavaScript are not actually required. JavaScript only checks a parameter when the function uses it. Sometimes you want callers to pass that argument. This trick uses ES6 default parameters to force it.

```js
/**
 * Called if a parameter is missing and
 * the default value is evaluated.
 */
function mandatory() {
  throw new Error('Missing parameter')
}
function foo(mustBeProvided = mandatory()) {
  return mustBeProvided
}
```

`mandatory()` runs when `mustBeProvided` is missing.

```
> foo()
Error: Missing parameter
> foo(123)
123
```

References:

- Sect. ["Required parameters"](http://exploringjs.com/es6/ch_parameter-handling.html#_required-parameters) in "Exploring ES6"
