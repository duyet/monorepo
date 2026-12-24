---
title: "Git: edit the commit you just made"
description: "How to fix a commit."
---

To add a file to the latest commit, or to edit the commit message, use `--amend`.

`git commit --amend` lets you update the most recent commit.

## Fix the commit message

```bash
$ git add <files>$đ git commit -m
$ git commit -m "implement feature A"

# Change commit messsageđ
$ git commit --amend
```

## Add a missing file to the latest commit, and edit the commit message

```
$ git add <files>
$ git commit -m "feat: implement feature A"

$ git add missing_file.rs
$ git commit --amend
```

## Add a missing file to the latest commit, and do NOT edit the commit message

```
$ git add <files>
$ git commit -m "feat: implement feature A"

$ git add missing_file.rs
$ git commit --amend --no-edit
```
