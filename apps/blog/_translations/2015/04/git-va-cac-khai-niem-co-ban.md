---
title: Basic concepts in Git
description: "You are a programmer, and sometimes you want to put a code file back to the state it was in before you messed with it. The simplest way is to copy the file before you edit it. If you do that, you keep adding the date of the change to the folder or file name. Copying the file yourself every time you edit is a lot of work, and it is easy to mix things up."
---

You are a programmer, and sometimes you want to put a code file back to the state it was in before you messed with it. The simplest way is to copy the file before you edit it. If you do that, you keep adding the date of the change to the folder or file name. Copying the file yourself every time you edit is a lot of work, and it is easy to mix things up.
Version-control systems such as Git were created to solve these problems.

## What is Git?

Git is a distributed version-control system. It was developed to manage the source code of Linux.

In Git, you can save the state of a file as an update history. So you can take a file you edited once back to an older state, and you can see where the file was changed.

![](https://4.bp.blogspot.com/-ZYIJIZWTj-I/VTvM1dMdDCI/AAAAAAAACWA/_V9XNOLwkAw/s1600/2color-lightbg%402x.png)

Also, when you are about to overwrite someone else's latest edited file with a file you edited from an older copy, a warning shows up when you upload it to the server. So you do not overwrite someone else's edits without knowing it.

Git uses a distributed model, the opposite of SVN or CSV. Each place that stores source is called a repository. It does not have to be stored in one central place. Each person on the team has a repository on their own machine.
That means if three people, A, B, and C, work on one project, the repo on A's machine, B's machine, and C's machine can connect to each other.

When you decide to send some change up to the server, you only need one "push". We can still share our changes with other people by committing or updating directly from their machine, without going through the original repository on the server (by sharing SSH with each other).

Benefits:

- It is safer (because each member's copy is a full copy of the original repository, for when the server is down).
- Members can still work offline. They can still commit and update on their local machine, or even with each other, without going through the server.
- When the server is back, they can push everything up to the server again.

Next I will introduce the concepts you need in Git:

## The repository

A repository, or repo for short, is simply the place that holds everything needed to keep and manage the changes and the history of the whole project. A repo has two main data structures: the object store and the index. All of the repo's data is stored in the directory you are working in, as a hidden folder named `.git`.

![](https://4.bp.blogspot.com/-fC2tMlgfHXo/VTvNssnSP1I/AAAAAAAACWI/C6nTDooFOiE/s1600/git-repo.png)

## Remote repository and local repository

First, a Git repository is split into two kinds: the remote repository and the local repository.

- Remote repository: a repository shared among many people, placed on a dedicated server.
- Local repository: a repository placed on your own machine, for one user.

Because the repository is split into local and remote, ordinary work can use the local repository. When you want to publish the work you did on the local repository, you upload it to the remote repository and publish it. Through the remote repository you can also pull down other people's changes.

![](https://2.bp.blogspot.com/-aBPG-ztqfk0/VTvHH59jZkI/AAAAAAAACVc/eXqR_iG3oys/s1600/basic-remote-workflow.png)

Image source: www.git-tower.com

## Branch

A branch is one of Git's strengths. With Git, managing branches is easy. Each branch in Git is a lot like a workspace. Jumping into a branch to work there is like switching to a new working context, and then you can quickly come back to the old context.

A branch is used to develop a new feature without affecting the current code.

The master branch is the "default" branch when you create a repository.
The master branch is usually the main branch of the application. For example, if you try a new feature and do not want it to affect the main code, you can create a new branch, and when you are done you merge it back into master. Joining two branches is called a merge.

![](https://4.bp.blogspot.com/-lwRXq80wt0U/VTvGLbXUrgI/AAAAAAAACVU/ekAhTHuKmBM/s1600/branches.png)

Image source: https://rogerdudler.github.io/git-guide/index.vi.html

## Merge

Merge source from another branch into the current branch. You will understand it better from the examples in later posts.
Notes:

- Check which branch you are on before you merge
- Push every local change up to Git before you merge
- Before you merge, pull the latest changes from the other branches, or at least from the branch you need to merge, down to your machine
- If the merge succeeds, you should push the source back up to the server
- You should merge with a GUI tool.

## Conflict

A conflict is the case where there are two changes on one line of code and the computer cannot decide which line is "right". "Right" here means "what the programmer intended".

To resolve a conflict you have to fix it by hand. You look at the conflicted file and decide which line to keep and which line to delete.

## Commit

To record adding or changing a file or directory in the repository, you do an operation called a commit.

When you commit, the repository creates a commit (or revision) that records the difference between the last committed state and the current state.

That commit is stored in the repository. Commits connect to each other in time order. By following these commits from the newest state, you can see the history of past changes, or what those changes were.

![](https://2.bp.blogspot.com/-ck1jR2dDy6s/VTvIjBktgaI/AAAAAAAACVo/D-_6lpJqojQ/s1600/capture_intro1_3_1.png)

These commits are named by 40 hex characters (a SHA-1 hash) that do not collide, hashed from the commit information. By naming a commit, you can point at a specific commit in the repository.

Every commit is required to have a commit message, explaining what you did in that commit.

## Git remote

To connect to another repo, people use a concept called a remote.

In real work it is not quite like the picture above, because not everyone's machine runs a "git server" that other people can connect to. Usually we use one shared repo, and the machines connect to that repo.

Two "git repo servers" that get used a lot are github.com and bitbucket.org.

In practice, when two people work on one project, they usually create a repo on GitHub or Bitbucket. The repo on A's machine connects to the repo on GitHub, and B's machine also connects to the repo on GitHub or Bitbucket. From there, A's source and B's source stay in sync through the repo on GitHub or Bitbucket.

So before you use Git, you should register an account on github.com or bitbucket.org.

## Working tree and index

In Git, the directories placed under Git's management, where people are actually doing the work, are called the working tree.

In Git, between the repository and the working tree, there is a place called the index. The index is where you prepare a commit to the repository.

![](https://2.bp.blogspot.com/-v1OCS7kHYBU/VTvKIXupM-I/AAAAAAAACV0/Mr-2OnCtKT4/s1600/capture_intro1_4_1.png)

Image source: backlogtool

In Git, when you commit, the state is not written straight into the repository from the working tree. What gets written is the state that was set up in the index built in between. So to record a file's state with a commit, you first have to tell the index about the file.

## Close

There are quite a few more definitions in Git. Above I only covered a few important ones. I will try to fill the rest in later.

In the next post I will show how to use Git, how to use GitHub, how to work in Git, and how to handle the cases you usually hit when a team works with Git.

## References

1. [Git Community Book](https://git-scm.com/book/)
2. [Pro Git](https://git-scm.com/book/)
3. [Think like a git](https://think-like-a-git.net/)
4. [GitHub Help](https://docs.github.com/)
5. [A Visual Git Guide](https://marklodato.github.io/visual-git-guide/index-en.html)
6. [Learn Git Branching](https://learngitbranching.js.org/)
7. [More Git and GitHub Secrets](https://zachholman.com/talk/more-git-and-github-secrets/)
8. [Understanding Git Conceptually](https://www.sbf5.com/~cduan/technical/git/)
