---
title: "Git: view one file on another branch"
description: "You are on one branch, and you want to see the contents of a file that lives on another branch, without checking that branch out."
---

You are on one branch, and you want to see the contents of a file that lives on another branch, without checking that branch out. You can peek at it with:

```bash
$ git show branch:file
```

Say you are on branch `new-thing` and you need to look at `app/controllers/AuthController.js` on `other-branch`. Type:

```bash
$ git show other-branch:app/controllers/AuthController.js
```

That is enough to read `AuthController.js` without checking out `other-branch`.
