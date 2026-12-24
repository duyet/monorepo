---
title: "Git rebase: squash commits with rebase"
description: "In a project your code keeps changing, and you push a pile of commits up to GitHub. One day your lead calls: \"Hey, fix this bit, fix that bit, the code is not up to standard, bla bla...\" So you grind through the code and the coding style until it is \"standard.\""
---

One way to squash many commits so the git history looks cleaner is `git rebase`.

Say the log looks like this:

```bash
$ git log --oneline
```

```
22cd1f4 Make grunt task clear @$
778e7be Edit jst grunt's config
4b0db4a Update grunt task, jst per line
6349fc3 Update model, need to do is user can delete there own comments
0aa5434 Fix Sumo code duplicate
134a970 Merge branch 'feedback-member'
3a8544a Facebook login, draft version
....
```

If you want to squash `22cd1f4` and `778e7be` into one (the two latest commits):

```
$ git rebase -i HEAD~2
```

```
pick 778e7be Edit jst grunt's config
pick 22cd1f4 Make grunt task clear @$

# Rebase 4b0db4a..22cd1f4 onto 4b0db4a
#
# Commands:
#  p, pick = use commit
#  r, reword = use commit, but edit the commit message
#  e, edit = use commit, but stop for amending
#  s, squash = use commit, but meld into previous commit
#  f, fixup = like "squash", but discard this commit's log message
#  x, exec = run command (the rest of the line) using shell
#
# These lines can be re-ordered; they are executed from top to bottom.
#
# If you remove a line here THAT COMMIT WILL BE LOST.
#
# However, if you remove everything, the rebase will be aborted.
#
# Note that empty commits are commented out

```

Git rebase opens an editor in the terminal. From the help text:

- `p, pick` = use the commit
- `r, reword` = use the commit, but change the commit message
- `e, edit` = use the commit, but stop so you can amend (change files, message)
- `s, squash` = use the commit, but meld it into the previous commit
- `f, fixup` = like `squash`, but drop the commit log message
- `x, exec` = run a command

On the second line, change `pick` to `f` to drop that commit and fold its file changes into the previous commit.
Save, then push back to the server. Use `git push -f` so git overwrites the history on the server.

```
$ git push origin feat/A -f
```

Avoid force-pushing `master` or the main branch. It affects everyone else.
