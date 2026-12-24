---
title: "Linux: absolute paths and relative paths"
description: "On Linux, when you work on a server, or just in a terminal, you end up touching files and directories and jumping around. One thing you have to know is the path."
---

On Linux, when you work on a server, or just in a terminal, you end up touching files and directories and jumping around. One thing you have to know is the path.

## Absolute path

The absolute path of a file or directory always starts with `/` (root), then the chain of directories it passes through until it reaches the target. In short, an absolute path is a path that starts with `/` (root).
Examples:

1. When you are standing in the directory `lvduit`, a child of `home` (you can also say `home` is the parent of `lvduit`), the absolute path of `lvduit` is `/home/lvduit`.
2. The absolute path of the file `xxx`, a child of the parent directory `abc`, where `abc` is a child of `lvduit`, is `/home/lvduit/abc/xxx`.

The point: an absolute path starts with `/`.

## Relative path

A relative path does not have to start from `/` (root). A relative path starts from the current directory. A relative path usually starts with the name of a directory or file, combined with these special directories:

- `.` (a dot). The directory `.` is special. It links to (stands for) the current directory (the working directory).
- `..` (two dots) links to (stands for) the parent of the current directory.

Example: try to read each bash line =]]

![](https://1.bp.blogspot.com/-7Vz3G6MLhWs/VOAh4mrkK4I/AAAAAAAACG4/DURQJ5i71pE/s1600/Screenshot%2Bfrom%2B2015-02-15%2B11%3A33%3A35.png)

Another example:
Say you are standing in `/home/lvduit` in the directory tree.
From there, `abc/xxx` is the relative path of the file `xxx`.
`/home/lvduit/abc/xxx` is the absolute path.

## Close

To the root directory:

```bash
$ cd /
```

Jump to any place when you know the absolute address:

```bash
$ cd /usr/lib/
```

Move into a child directory of the current directory:

```bash
$ cd docs  # hoặc ./docs
```

Move to the parent directory:

```bash
$ cd ..
$ cd ../..  # di chuyển đến thư mục mẹ 2 lần
```

Now say you are working in `/mnt/data/linux`. Then you switch to `/etc/sysconfig`. To go back to `/mnt/data/linux`, type:

```bash
$ cd -
```

`cd` with no argument takes you home, no matter where you are:

```bash
$ pwd
/net/ftp/pub/html
$ cd
$ pwd
/home/duyet
```

The same way, `~` also lets you go home like this:

```bash
$ cd ~
```
