---
title: "Hash Passwords in Node.js"
description: "Hashing a user's password before saving it to the database is required for any website. Node.js, not just other languages, has quite a few libraries for this."
---

Hashing a user's password before saving it to the database is required for any website. Node.js, not just other languages, has quite a few libraries for this.

[![Image: http://websitedesign.schoolsict.co.uk](https://4.bp.blogspot.com/-ye71o5GWvp0/VrGoa5MFAQI/AAAAAAAAPCg/EplwAJ4v5yk/s400/password-protection-flat_1.png)](https://blog.duyet.net/2016/02/nodejs-ma-hoa-mat-khau.html)

## [bcrypt.js](https://github.com/ncb000gt/node.bcrypt.js)

Bcrypt is used a lot. It was originally designed by Niels Provos and David Mazières. More at [Wikipedia](https://en.wikipedia.org/wiki/Bcrypt).

### Install

```
npm install bcrypt
```

### How to use

-

#### async (recommended):

To hash a password

```
var bcrypt = require('bcrypt');
bcrypt.genSalt(10, function(err, salt) {
    bcrypt.hash('B4c0/\/', salt, function(err, hash) {
        // Store hash in your password DB.
    });
});
```

To check a password:

```
// Load hash from your password DB.
bcrypt.compare('B4c0/\/', hash, function(err, res) {
    // res == true
});
bcrypt.compare('not_bacon', hash, function(err, res) {
    // res == false
});

```

Auto-gen a salt and hash:

```
bcrypt.hash('bacon', 8, function(err, hash) {
});
```

-

#### sync

To hash a password:

```
var bcrypt = require('bcrypt');
var salt = bcrypt.genSaltSync(10);
var hash = bcrypt.hashSync('B4c0/\/', salt);
// Store hash in your password DB.
```

To check a password:

```
// Load hash from your password DB.
bcrypt.compareSync('B4c0/\/', hash); // true
bcrypt.compareSync('not_bacon', hash); // false
```

Auto-gen a salt and hash:

```
var hash = bcrypt.hashSync('bacon', 8);
```
