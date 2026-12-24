---
title: Rest and Spread for JavaScript Objects
description: "Rest and spread keep getting more popular because they are convenient. Here are 7 tricks with JavaScript objects."
---

# 1. Add a property to an object

You can clone an object and add a property in one step. This clones `user` and adds `password`.

```js
const user = { id: 100, name: 'Howard Moon' }
const userWithPass = { ...user, password: 'Password!' }

user //=> { id: 100, name: 'Howard Moon' }
userWithPass //=> { id: 100, name: 'Howard Moon', password: 'Password!' }
```

# 2. Merge objects

Merge two objects into one.

```js
const part1 = { id: 100, name: 'Howard Moon' }
const part2 = { id: 100, password: 'Password!' }

const user1 = { ...part1, ...part2 }
//=> { id: 100, name: 'Howard Moon', password: 'Password!' }
```

Or merge with this syntax:

```js
const partial = { id: 100, name: 'Howard Moon' }
const user = { ...partial, ...{ id: 100, password: 'Password!' } }

user //=> { id: 100, name: 'Howard Moon', password: 'Password!' }
```

# 3. Remove a property (Exclude Properties)

You can drop a property by combining destructuring with the rest operator. This removes `password`.

```js
const noPassword = ({ password, ...rest }) => rest
const user = {
  id: 100,
  name: 'Howard Moon',
  password: 'Password!',
}

noPassword(user) //=> { id: 100, name: 'Howard moon' }
```

# 4. Remove a property dynamically (Dynamically Exclude Properties)

This trick uses computed property names to delete a property by name:

```js
const user1 = {
  id: 100,
  name: 'Howard Moon',
  password: 'Password!',
}
const removeProperty =
  (prop) =>
  ({ [prop]: _, ...rest }) =>
    rest
//                     ----       ------
//                          \   /
//                dynamic destructuring

const removePassword = removeProperty('password')
const removeId = removeProperty('id')

removePassword(user1) //=> { id: 100, name: 'Howard Moon' }
removeId(user1) //=> { name: 'Howard Moon', password: 'Password!' }
```

# 5. Reorder properties (Organize Properties)

Move `id` to the front.

```js
const user3 = {
  password: 'Password!',
  name: 'Naboo',
  id: 300,
}

const organize = (object) => ({ id: undefined, ...object })
//                            -------------
//                          /
//  move id to the first property

organize(user3)
//=> { id: 300, password: 'Password!', name: 'Naboo' }
```

# 6. Default properties (Default Properties)

`setDefaults` adds `quotes: []` when the object has no `quotes`.

```js
const user2 = {
  id: 200,
  name: 'Vince Noir',
}

const user4 = {
  id: 400,
  name: 'Bollo',
  quotes: ["I've got a bad feeling about this..."],
}

const setDefaults = ({ quotes = [], ...object }) => ({ ...object, quotes })

setDefaults(user2)
//=> { id: 200, name: 'Vince Noir', quotes: [] }

setDefaults(user4)
//=> {
//=>   id: 400,
//=>   name: 'Bollo',
//=>   quotes: ["I've got a bad feeling about this..."]
//=> }
```

# 7. Rename a property (Renaming Properties)

Combine the tricks above and you get a `rename` function that renames one property:

```js
const renamed = ({ ID, ...object }) => ({ id: ID, ...object })

const user = {
  ID: 500,
  name: 'Bob Fossil',
}

renamed(user) //=> { id: 5000, name: 'Bob Fossil' }
```

# References

- https://blog.bitsrc.io/6-tricks-with-resting-and-spreading-javascript-objects-68d585bdc83
- https://javascript.info/rest-parameters-spread-operator
