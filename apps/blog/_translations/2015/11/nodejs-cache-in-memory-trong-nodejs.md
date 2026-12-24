---
title: "Node.js: in-memory cache"
description: "memory-cache is a simple Node.js package. It caches a variable, or any value, in memory so you can manage it, and you can set a time so the cache drops itself when you need that."
---

memory-cache is a simple Node.js package. It caches a variable, or any value, in memory so you can manage it, and you can set a time so the cache drops itself when you need that.

<!-- Note: Original images from blogspot are no longer accessible (HTTP 403). Consider migrating to local /media storage. -->

## Installation

```bash
npm install --save memory-cache
```

## Usage

```javascript
var cache = require('memory-cache');

// now just use the cache

cache.put('foo', 'bar');
console.log(cache.get('foo'))

// that wasn't too interesting, here's the good part

cache.put('houdini', 'disappear', 100) // Time in ms
console.log('Houdini will now ' + cache.get('houdini'));

setTimeout(function() {
  console.log('Houdini is ' + cache.get('houdini'));
}, 200);
```

prints:

```
bar
Houdini will now disappear
Houdini is null
```

## API

### put = function(key, value, time)

- Store a value in memory.
- If you omit time, the value is kept forever.

### get = function(key)

- Read a cached value.
- If the key does not exist, it returns null.

### del = function(key)

- Delete a value. Returns true if the delete worked, otherwise false.

### clear = function()

- Delete the whole cache.

### size = function()

- Return how many values are stored in the cache.

### memsize = function()

- Return the total memory the cache is using.

### debug = function(bool)

- Turn debug mode on or off.

### keys = function()

- Return the list of keys.
