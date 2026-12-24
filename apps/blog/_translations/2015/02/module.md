---
title: Modularizing code
description: "We usually want to start writing code right away. That enthusiasm can hurt later, when the app grows and expands. Then we may have to rewrite code, or hit more serious problems."
---

When we start writing code, we usually want to ship it immediately. That enthusiasm can hurt later, when the app grows and expands, and we have to rewrite code or hit problems we did not want. One approach that works is to modularize. Here is what you get from it.

## Keeping the code maintainable

Modularizing splits the app into sensible pieces. You can find the code and edit it when you need to. That keeps the project consistent and clear.

## Scalable

The code is easier to extend. Adding new directives and new pages does not bloat the current directory. New developers can get into it more easily once you have a clear structure. With this approach you can also add or remove features in the app, try new behavior, or drop it when you do not need it.

## Debugging

Debugging gets much simpler if you modularize. Finding and fixing the broken parts of the code is easier, and you save time and effort.

## Testing

Writing test scripts and testing a modularized app is much easier than testing one that is not. That helps you keep the quality and performance of the app.

### A concrete example

Say you have a task-management app. Instead of writing all the code in one file, you can split it into modules like this:

- **User module**: handles user features such as login, signup, and account management.
- **Task module**: manages tasks, adding, editing, and deleting work.
- **Notification module**: manages notifications sent to users.

With this structure, if you need a new feature or you need to debug, you only focus on the related module. That makes you faster and saves time.

Modularizing is an effective way to manage code. It makes the app easier to maintain, extend, debug, and test. Using it helps you grow the app in a way that lasts, and in a more professional way.
