---
title: What is package.json?
description: "When you start building a site with Node.js, one thing you always see in GitHub sources is `package.json`. What is it, and why do we always need it when building an app with Node.js?"
---

When you start building a site with Node.js, one thing you always see in GitHub sources is `package.json`. What is it, and why do we always need it when building an app with Node.js?

## Introduction

`package.json` is a special file. You can think of it as a document that tells you which packages this pile of code needs. (Node.js is built on many modules called packages, managed through npm.) `package.json` is npm's config file. It tells npm what it has to install, plus information about the app, the version, and so on.

The `package.json` file is written in JSON.

The `package.json` file sits in the root directory of the project.

Here is a quick look. This is what you usually see in a `package.json`:

```json
{
  "name": "Vote-sc-UIT",
  "description": "Realtime Vote System base anonymous.",
  "homepage": "http://project.lvduit.com/nodejs/vote-sc-uit/",
  "keywords": ["vote", "realtime", "functional", "server", "client", "browser"],
  "author": "Van-Duyet Le <lvduit08@gmail.com>",
  "contributors": [],
  "dependencies": {
    "async": "~0.9.0",
    "body-parser": "~1.5.2",
    "bower": "~1.3.8",
    "compression": "~1.0.9",
    "connect-flash": "~0.1.1",
    "connect-mongo": "~0.4.1",
    "consolidate": "~0.10.0",
    "cookie-parser": "~1.3.2",
    "cron": "^1.0.5",
    "express": "~4.7.2"
  },
  "main": "app.js",
  "version": "1.1.6"
}
```

## The parts of `package.json`

`package.json` holds a lot of information. Usually we only care about a few main fields.

### name

The name of the project or package. You should capitalize the name field. This field is required. If you publish your project, this name field becomes the package name, so it has to be unique.

### version

The version of the project. How you write a version is currently defined by someone named Semantic Versioning. The rule is that a version has 3 parts, `MAJOR.MINOR.PATCH`.
In the original wording:

- `MAJOR` version when you make incompatible API changes
- `MINOR` version when you add functionality in a backwards-compatible manner
- `PATCH` version when you make backwards-compatible bug fixe

Example:

```json
{
  "name": "Vote-sc-UIT",
  "version": "1.1.3"
}
```

### description

The description of the project. Keep it short, clear, and easy to understand. Do not make it up.

### author

Information about the author. I hope that one day some package on npm has your name on it.

### dependencies

This one matters. In a project you use a lot of packages. Those packages are already written. You just require them and go.

Example: the package `sails` or `express` is a framework, `jade` is a template engine package, `socket.io` supports realtime apps, and so on.

To do that, you have to install the package with npm. The `dependencies` field tells npm which packages it needs to install.

Example:

```json
"dependencies" : {
        "async": "*",
        "body-parser": "~1.5.2",
        "bower": "~1.3.8",
        "compression": "~1.0.9",
        "connect-flash": "~0.1.1",
        "connect-mongo": "~0.4.1",
        "consolidate": ">0.10.0",
        "cookie-parser": "~1.3.2",
        "cron": "^1.0.5",
        "express": "~4.7.2"
  },

```

The value of this field is a JSON object: the package name and the version of that package.
Once you have a `package.json`, you can install these packages automatically with:

```bash
$ npm install
```

How you write the version matters too. Looking at the example, you see a few forms:

- `"*"` means npm installs the latest version of the package.
- `"~1.5.2"` the `~` tells npm to install 1.5.x from >=1.5.2 to <1.6.0
- `"^1.0.5"` versions from 1.0.5 up to <2.0.0 (MINOR and PATCH may change)
- `">0.10.0"` the version must be greater than 0.10.0

## Close

There are quite a few more fields and rules in `package.json`. You can read more here: [https://docs.npmjs.com/cli/v10/configuring-npm/package-json](https://docs.npmjs.com/cli/v10/configuring-npm/package-json)
