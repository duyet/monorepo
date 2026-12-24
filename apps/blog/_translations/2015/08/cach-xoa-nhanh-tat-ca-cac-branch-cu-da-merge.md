---
title: "Git: quickly delete every old branch already merged into master"
description: "If a repo has a lot of branches, each one building one feature, many of them are finished and already merged into the main branch (master, for example). I call those old branches."
---

If a repo has a lot of branches, each one building one feature, many of them are finished and already merged into the main branch (master, for example). I call those old branches.

An old branch does not need more code. Find it and delete it so the repo stays clean. I am lazy, though, and sometimes there are a few hundred of them. Deleting them by hand wears your teeth down.

Here is a trick to delete old branches already merged into the current branch:

```bash
$ git branch --merged | grep -v "\*" | xargs -n 1 git branch -d
```

Branches still in development are kept.

To preview what would be deleted, without deleting yet:

```bash
$ git branch --merged | grep -v "\*"
```

To also delete merged remote branches:

```bash
$ git push origin --delete $(git branch -r --merged origin/master | grep -v master | sed 's/origin\///')
```
