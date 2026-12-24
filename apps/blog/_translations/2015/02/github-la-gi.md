---
title: What is GitHub?
description: "GitHub, also called a social network for developers, went live in February 2008. It is a service that uses a distributed version-control system so people can store source code for their projects. Git is a distributed source-control model. It has every feature of a source control system like SVN, and more."
---

GitHub, also called a social network for developers, went live in February 2008. It is a service that uses a distributed version-control system so people can store source code for their projects. Git is a distributed source-control model. It has every feature of a source control system like SVN, and more.
GitHub offers a commercial service and free accounts for open-source projects. GitHub became, and still is, the most popular Git server for hosting source code in the world. Other Git alternatives such as GitLab, Gitea, and Gitpod are available, but GitHub is still the community's first choice.

GitHub now has millions of developers and tens of millions of repositories, which makes it the largest source-code host in the world. Most large open-source projects and millions of companies (from startups to big corporations such as Microsoft, Google, and Amazon) use GitHub. That shows how common GitHub is in the global programming community.

## How you work with GitHub

Working with GitHub, or with Git in general, has two main workflows: a local workflow and a server workflow.

You can change source code locally. Once the change is done, you commit it to the server. The copy on the server should be a finished feature, or a finished bugfix that has been tested, or at least a copy that runs. Do not commit half-done, untested code to the server repository. That gets in the way of other people. You can do that on the local repository. (You can also create a branch on the server for half-done code or an unfinished feature, the way you used to with SVN. That uses space on the server and costs you time talking to the server. So why not commit it to the local repository? It is faster to work with, and it does not use server space.)

A bit further: from a GitHub repository, using Git's own method, you can build a production site by pushing changes to it. When you talk to the server repository (updating or changing it), GitHub requires you to prove "who you are". GitHub supports several ways to authenticate: SSH keys, Personal Access Tokens, GitHub CLI, OAuth, and SAML SSO. SSH keys are still one of the most common ways to authenticate with GitHub repositories.

## Working with a repository locally

Two commands you use all the time are git add and git commit.

- `git add`: add a changed file to the stage
- `git commit`: commit the files you added to the stage, up to the local repository. There are other commands worth looking at too.

## Working with a repository on the GitHub server

After you have made a mess locally, once you have a stable, finished copy, you decide to update the server repository with:

- `git push`: push changes from the local repository to the server repository
- `git fetch`: update changes from the server repository down to the local repository
- `git pull` / `git rebase`: copy source code from the server to the local workspace (the equivalent of checkout in SVN)

## GitHub's API

On top of the strong features of distributed source control in Git, GitHub also gives you important features through these APIs:

- API to Update The Repository via HTTP: GitHub lets you edit source files from a web browser over HTTP POST.
- API to Access Compare Views: this lets you review and compare project code by looking at commits, comments, and the lines that differ between two versions of a code file. This also goes through HTTP POST, and you can do it in a web browser.
- API to Manage Service Hooks: GitHub supports an extension called post-receive hooks. It lets you register a URL of yours (a web hook) for repositories. Whenever someone pushes their source code to the repository, GitHub notifies you by POSTing information (as JSON) about that push to the URL you registered. There are many other useful APIs. You can see all of them at [GitHub API Documentation](https://docs.github.com/en/rest).
