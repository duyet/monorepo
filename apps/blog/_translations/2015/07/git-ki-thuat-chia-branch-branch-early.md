---
title: "Git: how to branch, \"Branch early, branch often\""
description: "A post I wrote on the CodeDaily blog, about branching technique and branch workflow."
---

A post I wrote on the CodeDaily blog, about branching technique and branch workflow.

There is a line every developer working with Git should know by heart:

> Branch early, branch often

It means you should make branching a habit. Whatever you are about to do (a new task, a new feature, ...), the first step is always: create a new branch.

Why a branch? Can't I just work on master?

Nobody stops you from working directly on the `master` branch. It hides a lot of trouble, though.
Example: you are heads-down on a feature, then the client calls and says there is a serious bug that has to be fixed now. What do you do? Stash everything you are working on into a temporary store, or back up the current code and revert the lot so you can fix the client's bug first?

Those work, but they are not great, and they always leave some mess behind.

To avoid that, get used to creating a branch. To see how branch work actually goes, here is the same example handled that way:

You start the day and pick a new feature. The first thing you do is create a new branch with `git checkout` and `-b`.

![](https://4.bp.blogspot.com/-s4EMBlWhY34/VadEZkNL7YI/AAAAAAAACnc/byhewvc8IsQ/s1600/s1-1024x417.png)

![](https://3.bp.blogspot.com/-uspVsG_BzcM/VadEiRHx95I/AAAAAAAACnk/OIJgxqVFd_k/s1600/s2-1024x413.png)

While you work, `commit` when a piece of the feature is done. No need to `push` yet.

![](https://3.bp.blogspot.com/-rpFBfIa18xk/VadErR34TeI/AAAAAAAACns/G1-TYFQ6VWM/s1600/s3-1024x417.png)

Some days you are deep in it and the client shows up out of nowhere and dumps a pile of work on you.

![](https://3.bp.blogspot.com/-IQ-YtYUp2Eg/VadEyA7oX9I/AAAAAAAACn0/Q7fX39B3Osw/s1600/s4.png)

You cannot really refuse, so you turn and fix his stuff first. Switch back to `master` (commit everything on the branch you are on before you switch) with `checkout`.

![](https://1.bp.blogspot.com/-7QZMuA8jUzU/VadE5IcZCOI/AAAAAAAACn8/WhsufMSvR8g/s1600/s5.png)

The point of going back to master is that the new work does not get tangled up with the feature you left half done. Pull often, too, so you have the latest code before you start the new work. From master, create a new branch:

![](https://3.bp.blogspot.com/-Xqc3xRSHu2w/VadFCs2nvBI/AAAAAAAACoE/AHJdbgt4CbQ/s1600/s6.png)

When that work is done, `commit` it on that branch:

![](https://2.bp.blogspot.com/-SMwaCwbTWho/VadFI0USnII/AAAAAAAACoM/0X2fO-epgtk/s1600/s8.png)

Then switch back to `master` and `git merge` the changes from the branch you just finished into master.

![](https://1.bp.blogspot.com/-VQSFFKjDyhI/VadFPiBPyYI/AAAAAAAACoU/Fcatyec0ajQ/s1600/s9-1024x428.png)

Now you can push, and tell the client his requests are fixed. Then go back to the branch where the earlier work is still unfinished.

![](https://4.bp.blogspot.com/-cVo6xdsrAso/VadFWBuup2I/AAAAAAAACoc/xiuKheUuTnQ/s1600/s10.png)

Keep coding. When it is done, commit.

![](https://1.bp.blogspot.com/-p_8xF9Y15mQ/VadFbdKEDUI/AAAAAAAACok/vgkDhX0BgCk/s1600/s11-1024x421.png)

Go back to master, and `git merge` the features you just finished into master. Then push. The work is done :D

![](https://4.bp.blogspot.com/-uWIS7CystjI/VadFk6YKZtI/AAAAAAAACos/NB9sATsomqM/s1600/s12-1024x419.png)

Branching looks like a lot of steps. It is still necessary. To make it less painful, skip typing the commands by hand and use a tool like `SourceTree`. It is visual, and it is strong.

To close: a small exercise. Look at the branch tree below and replay the steps from the example above, one node at a time.

![](https://2.bp.blogspot.com/-iEzhN7GcC0Y/VadFsF9kmgI/AAAAAAAACo0/gp-zYf7bmWE/s1600/s12b.png)
