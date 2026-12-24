---
title: "Git: recovering old code"
description: "Git is a strong tool for managing a project, and people use it widely today. Here are a few cases where you may need to recover source code after a mistake, and other situations you run into often."
---

Git is a strong tool for managing a project, and it is widely used. Sometimes you need to restore source code after a mistake, after code that is wrong, or after plenty of other situations. Here are specific cases you can hit, and how to handle them:

![Git Logo](https://git-scm.com/images/logos/downloads/Git-Logo-2Color.png)

## 1. When you edited the source but have not staged it

If you edited the source but have not added it to the stage, you can use these commands to get back to the original state:

```bash
$ git clean -df
$ git checkout -- .
```

**⚠️ Note:** `git clean -df` deletes every untracked file and directory. Check carefully first with `git clean -dn` (dry-run) to see which files would be deleted.

## 2. When you staged changes but have not committed

If you added the changes to the stage but have not committed, you can use these commands to unstage the changes and clean the working directory:

```bash
$ git reset HEAD
$ git clean -df
```

## 3. When you committed but have not pushed

If you committed but have not pushed, you can undo the commit with:

```bash
$ git reset HEAD~1 --hard
```

**⚠️ Warning:** `git reset --hard` permanently deletes the changes. Be sure you do not need those changes before you run it. If you only want to keep the changes, use `git reset HEAD~1 --soft` or `git reset HEAD~1` (mixed mode).

## 4. When you committed and pushed

If you already committed and pushed, and someone else has fetched and is using the source, taking the change back is not simple. You can still create a new commit that reverses what you pushed:

```bash
$ git revert HEAD~1..HEAD
```

Those commands help you handle source recovery in Git. They keep the workflow smooth and help you avoid mistakes that are not worth making.

---

**📝 Update 2025:** From Git 2.23 on, Git introduced newer commands that are easier to read:

- `git restore <file>` - replaces `git checkout -- <file>` (restore a file)
- `git restore --staged <file>` - replaces `git reset HEAD <file>` (take a file out of the staging area)
- `git switch <branch>` - replaces `git checkout <branch>` (switch branch)

The old commands still work, but the new ones are recommended because they are clearer and easier to understand.
