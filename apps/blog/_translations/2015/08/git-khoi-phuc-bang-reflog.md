---
title: "Git: recover with reflog after you delete a commit or a branch"
description: "Sometimes you hard-reset by accident, delete a commit, or drop a branch. Very few people know how to recover from that, and some even rewrite the code from scratch. Luckily, most of us can lean on Git's \"time machine\": reflog."
---

Sometimes you hard-reset by accident, delete a commit, or drop a branch. Very few people know how to recover from that, and some even rewrite the code from scratch. Luckily, most of us can lean on Git's "time machine": [`reflog`](https://git-scm.com/docs/git-reflog).

## Read the reflog to restore any commit

Reflog is a time machine. It records everything you did, including when you deleted a commit.

```bash
0979a9e HEAD@{1}: reset: moving to HEAD~
4d77eb9 HEAD@{2}: commit: Add UI for data showcase.
0979a9e HEAD@{3}: commit: Finish UAF module, need update xls file normaly
4d3afe9 HEAD@{8}: commit: Finish UFM Module
c1fe83d HEAD@{9}: commit: Add faculty to model
b5d314a HEAD@{10}: commit: Add faculty_code
c528ae5 HEAD@{11}: pull: Fast-forward
...
```

`0979a9e` or `HEAD@{3}` is the id of the commit `Finish UAF module, need update xls file normaly`.
To restore that commit:

```
git reset --hard 0979a9e
HEAD is now at 0979a9e Finish UAF module, need update xls file normaly
```

## You ran reset --hard by mistake

Same as above. Look at the reflog.

```bash
$ git reset --hard HEAD~
```

The result looks like:

```bash
0979a9e HEAD@{1}: reset: moving to HEAD~
4d77eb9 HEAD@{2}: commit: Add UI for data showcase.
0979a9e HEAD@{3}: commit: Finish UAF module, need update xls file normaly
237e662 HEAD@{4}: commit: Add noti token update in UFM module
2e99cad HEAD@{5}: commit: Add run shell script, fix out of memory
712d37c HEAD@{6}: commit: Fix priority, SGU doesn't have priority value
295779f HEAD@{7}: pull: Fast-forward
....
```

![](https://1.bp.blogspot.com/-3KF--ZtRoJ8/VcRHZTobPXI/AAAAAAAACsA/ytQrNZKU_1Q/s1600/reflog-duyetdev.png)

`0979a9e` is the commit that reset HEAD. `4d77eb9` is the lost commit you need to jump back to. To restore:

```bash
git reset --hard 0979a9e
HEAD is now at 0979a9e Finish UAF module, need update xls file normaly
```

## You deleted a branch

If you deleted a branch with `branch -D`:

```bash
$ git br -D duyet
Deleted branch duyet (was 700674f).
```

You can recover it the same way you recover a lost commit.
Look at the history with **reflog**:

```bash
$ git reflog

9b48127 HEAD@{0}: checkout: moving from duyetdev to master
788674f HEAD@{1}: reset: moving to 788674f
```

The state you want is `788674f`, so:

```bash
$ git branch develop 788674f
$ git checkout develop
```

And you are back on the branch you just deleted.

## End

Reflog is a strong tool in Git, like a time machine that lets us restore data from almost anywhere. It is not the only tool, but it can be the last rescue when we "slip". Good luck! :D
