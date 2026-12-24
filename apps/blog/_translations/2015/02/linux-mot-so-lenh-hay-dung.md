---
title: "Linux: commands I use a lot"
description: "I have used Linux for a long time. A lot of people studying operating systems will have a hard time with administration if they do not know a few essential commands. I wrote down some useful commands I use often on Linux, so they are easy to look up."
---

I have used Linux for a long time. A lot of people studying operating systems will have a hard time with administration if they do not know a few essential commands. I wrote down some useful commands I use often on Linux, so they are easy to look up.

![](https://3.bp.blogspot.com/-4cvpjZwnz50/VN4p_hlVBOI/AAAAAAAACFE/0kqpzy9wJQ0/s1600/IMG_8804_resize.jpg)

## First of all

First, the most important command when you start learning commands in the terminal is `man`. `man` shows you the manual for how to use a command (`man` is short for manual).
Example:

```bash
$ man cp
$ man ls
```

`man` shows the details, the meaning, how to use a command, and its parameters.

![](https://3.bp.blogspot.com/-msPIi9OmGCA/VN9w9joiUBI/AAAAAAAACGQ/6tpcUMXAuz8/s1600/Screenshot%2Bfrom%2B2015-02-14%2B22%3A57%3A02.png)

## Used the most

- `pwd` prints the directory you are working in (for example `/etc/home/lvduit/Downloads/`). See also [absolute paths and relative paths in Linux](/2015/02/linux-duong-dan-tuyet-doi-va-duong-dan-tuong-doi.html).
- `cd` changes directory. It is short for change directory (for example `cd ..` goes up one level from the current directory; `cd vidu` goes into the directory `/vidu`).
- `ls` lists the contents of a directory.
- `mkdir` creates a new directory (`mkdir directory_name`).
- `touch` creates a new file (`touch file_name`).
- `rmdir` deletes a directory (`rmdir directory_name`).
- `cp` copies a file or directory (`cp source_file destination_file`).
- `mv` moves a file or directory. It is also used to rename a file or directory (`mv old_location new_location` or `mv old_name new_name`).
- `rm` deletes a file (`rm file_name`).

To search for a file, you can use:

- `find <search criteria>`: for file names.
- `grep <search criteria>`: to search the contents of a file.

To view a file, you can use:

- `more <file name>` shows the file page by page.
- `cat <file name>` shows the whole file.
- `head <file name>` shows the first lines.
- `tail <file name>` shows the last lines (useful when you want the latest log lines of a system file).

## Editors in the terminal

To edit a file, you have to use an editor built into the command line. Usually that is **vi**, used as `vi <file name>`.

See: [Using the "vi" editor on Linux](https://blog.duyet.net/2014/06/su-dung-trinh-soan-thao-vi-trong-linux.html#.VN9uBhJ811g)

I also use nano a lot, for quick edits to config files.

![](https://1.bp.blogspot.com/-FXksOXNjgQg/VN9zRVVhgEI/AAAAAAAACGk/6P9lylqoOwI/s1600/Screenshot%2Bfrom%2B2015-02-14%2B23%3A08%3A48.png)

## Extracting archives

To extract an archive (usually with a `tar.gz` extension), use `tar` as `tar -xvf <file_name>`.

## Printing a file

To print a file, use `lpr <file_name>`. Note that you need some daemons running to manage the printer. Usually that is CUPS (mainly the UNIX Printing System), which can be used on all the major distributions.

To remove a file from the printer queue (you can list the queue with `lpq`), use `lprm <file_name>`.

## The TAB key

On any distribution, you can use the TAB key to complete a command or a file name. This is very useful once you know the commands. You can also use the up and down keys to scroll through commands you already typed.

![](https://1.bp.blogspot.com/-R4Z4Mi5BwPI/VN9x3N7tqRI/AAAAAAAACGY/cvd8VP1SbuM/s1600/Screenshot%2Bfrom%2B2015-02-14%2B23%3A02%3A52.png)

## Multiple commands

You can run multiple commands on one line. For example, if you want to create three directories on one line, the syntax can be:

```bash
$ mkdir ./lvduit; mkdir ./uit
```

or

```bash
$ mkdir ./lvduit && mkdir ./uit
```

## Piped commands

Another interesting thing is piped commands. You can send the output of one command through another. For example, `man mkdir | tail` prints the last lines of the manual page for `man mkdir`.
Whatever `man mkdir` prints, `tail` catches it and prints the last lines of what it caught.

## Showing processes on a Linux system

One job you need when administering a Linux system is to keep track of the processes that are running. Once you know which processes are running, you can stop the ones that slow the system down. Information about system processes also tells you which processes to stop when they make the system unstable. So knowing which processes are running matters a lot. Linux supports many ways to inspect processes. One of them is `ps`. When you use it, information about running processes is displayed. You only need to type this into the terminal:

```bash
$ ps aux | less
```

You can also combine it with other options:

- `ps –A` checks every process on the system.
- `ps -U root -u root –N` checks every process except system processes.
- `ps -u username` checks processes run by a given user.

Or you can use `top` to watch processes running on the system in real time.

## Watching average CPU load and disk activity

If you are a Linux system administrator, you need a way to keep a reasonable balance of input and output load across physical disks. You can change the system configuration to do that. A much simpler method is `iostat`, which manages input and output load devices on Linux by watching how long those devices are active and their average transfer rate. The command reports CPU (Central Processing Unit) information, and input and output information for devices, partitions, and the network file system (NFS).

To get NFS directory information, use:

```bash
$ iostat –n
```

Check the memory map of processes on Linux:

```bash
$ free
```

After you run this you see the total used and unused physical memory, and the total memory on the system. It also shows cache memory used by the kernel.

## Watching system behavior, hardware, and system information on Linux

For many Linux users, watching the system is a complicated task. Most Linux distributions ship quite a few monitoring tools. Those tools give you ways to check system behavior. Watching the system lets you track why performance is being held back. One necessary job is looking up information about system behavior, hardware, and memory. There is a simple command that shows information about processes, memory, paging, IO blocks, faults, and CPU behavior: `vmstat`.

You only need to type this into the terminal:

```bash
$ vmstat 3
```

You can also use `vmstat –m` to check memory information, and `# vmstat –a` to show active and inactive memory pages.

## Checking hardware information on a Linux system

For some Linux users, checking hardware information is not easy. Linux is a complex system, but it includes tools that get detailed hardware information. For example, a fairly simple command to check hard-disk information is `hdparm`. It provides a command-line interface for managing many kinds of hard disks supported by Linux's ATA/IDE device-control subsystem. It gives you a command that displays identification information such as capacity, details, and so on, straight from the drive. That information is stored in a new extended format. Log in as root and use:

```bash
$ hdparm -I /dev/sda
```

Or:

```bash
$ sudo hdparm -I /dev/sda
```

The system's hard-disk information is then displayed.

## System administration

- `ps`: shows the programs currently running (very useful: `ps` is a full view of every program).

- To stop a service or an application, use `kill <PID>`.

- `top`: works a lot like Task Manager in Windows. It reports all system resources, running processes, average load, and so on. `top -d <delay>` sets the refresh interval. You can set any value, from .1 (10 milliseconds) to 100 (100 seconds) or even larger.

- `uptime`: shows how long the system has been up, and the average load over that time, then over the previous 5 minutes and 15 minutes.

- `free`: shows information about system memory.

- `ifconfig <interface name>`: see details of network interfaces. An ethernet interface is usually named `eth()`. **Note**: `ifconfig` is obsolete. Use the `ip` command instead (for example `ip addr show`).

- `passwd`: lets you change a password (`passwd password_owner` or another username if you are logged in as root).

- `useradd`: lets you add a new user (see `man useradd`).

- `rlogin`: used to control or run commands on another machine. **Note**: `rlogin` has been discontinued and is not safe. Use `ssh` instead.

- `exit`: leave the system (Bourne shell)

- `logout`: leave the system (C shell)

- `id`: the user's identity

- `logname`: the login name of the user

- `newgrp`: switch the user to a new group

- `uname`: the name of the system (host)

- `who`: shows who is logged into the system

## Running commands as root

If you are ever asked to log in as root, you can log in temporarily with `su`. You can also use `sudo` to run one command as root.

Normally a user cannot create directories all over the place, only in certain locations. Now you want to create `/lvduit` inside `/root`'s home. `mkdir` will complain. Add `sudo` and that is solved:

```bash
$ sudo mkdir /root/lvduit
```
