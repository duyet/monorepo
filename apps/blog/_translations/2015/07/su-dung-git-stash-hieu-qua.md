---
title: "Git: use git stash well"
description: "Git is a very effective tool for managing source code, and it is extremely common: almost every company and dev team uses it. The post below, by Lê Việt Tú on Kipalog, shows how to use git stash well."
---

Git is a very effective tool for managing source code, and it is extremely common: almost every company and dev team uses it. The post below, by Lê Việt Tú on [Kipalog](http://kipalog.com/posts/Su-dung-git-stash-hieu-qua), shows how to use git stash well.

![](https://1.bp.blogspot.com/-3yYbNqRb-g4/VaUEdtFF9QI/AAAAAAAACm0/yuduSPkQak8/s640/git.png)

## Save your changes

`Git stash` is what you use when you want to save changes that are **not committed yet**. It is useful when you need to switch to another branch while the current one is still half done.

To save everything you are in the middle of, use `git stash` like this:

```bash
$ git stash
# or just "git stash save" in older versions
```

The branch is now "clean", and `git status` shows you can switch to whatever branch you want. You can `git stash` **as many times as you like**. Each time, git stores that whole set of changes as one item on a stack.

## Get the changes back

After one or several `git stash` calls, list the saved changes with:

```
$ git stash list
stash@{0}: WIP on <branch-name>: <latest commit>
stash@{1}: WIP on <branch-name>: <latest commit>
stash@{2}: WIP on <branch-name>: <latest commit>

```

To see the contents of each change, add `-p`:

```bash
$ git stash list -p
```

Or look more closely at the first saved change:

```bash
$ git stash show stash@{1}
```

To apply the change from stash 1:

```bash
$ git stash apply stash@{1}
```

## Drop changes you do not need

Sometimes you want the change back and you also want it removed from the stack. Then:

```bash
$ git stash apply stash@{1}
$ git stash drop stash@{1}
```

Or, simpler:

```bash
$ git stash pop stash@{1}
```

If you want to wipe the _whole stack_, use `clear`:

```bash
$ git stash clear
```
