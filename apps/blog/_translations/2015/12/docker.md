---
title: What is Docker?
description: "What Docker is, and why it is useful."
---

What Docker is, and why it is useful.

![](https://4.bp.blogspot.com/-_yUdu_nrol8/VnZeC8EMsdI/AAAAAAAAMG0/Qiij482W6lg/s1600/product%2B-%2Bengine.png)

## What is Docker?

Docker is a tool that builds a "packaged" environment (also called a container) on a machine without touching the machine's current environment. The environment inside Docker runs on its own.

Some developers prepare these environments in advance, upload them, and let other people pull them down. Those are called images.

## Docker and a virtual machine?

Docker packages an environment, and it packages an operating system in there too. So how is Docker different from a virtual machine?

### Virtual machine

![What is a VM diagram](https://1.bp.blogspot.com/-L1MR5K0rxCA/VnZW_3dldeI/AAAAAAAAMGY/c2mwzOvr0W0/s1600/what-is-vm-diagram.png)

Each virtual machine holds the app, plus libraries and an operating system. Each app like that takes tens of GBs.

### Docker

![What is Docker diagram](https://4.bp.blogspot.com/-LAeYmjceju4/VnZXDlR9hNI/AAAAAAAAMGk/be31bdghXhM/s1600/what-is-docker-diagram.png)

Each container holds the app and its own libraries, but the kernel is shared with the other containers. Each kernel runs in an environment isolated from the others. The Docker infrastructure runs on any computer, any cloud, any platform. So you can ship the app anywhere and not worry about the dev environment, missing libraries, and so on.



In short, Docker:

- Docker is very good at building and sharing disk images through Docker Hub
- Docker is infrastructure-management software
- Docker works very well with config-management tools (for example Chef, Puppet)
- Docker uses storage drivers (btrfs, overlay2, and so on) to manage the filesystem, and that can be shared with other users. (The way Git works.) Today, overlay2 is the most common driver.
- Docker has a central store of disk images (public or private). That makes it easy to run on many operating systems (Ubuntu, Centos, Fedora, Gentoo).

## When to use Docker

- Docker is a simple tool, like Git or Java, that you can tie tightly into daily development or operations.
- Use Docker as a version-control system for your whole operating system.
- Use Docker when you want to contribute or share your operating system with a group.
- Use Docker to run the code on your laptop in an environment that matches the server.
- Use Docker when your app has to pass through several stages of development.

Try Docker and see. I will list a few commands I use a lot.

## Basic commands

### Pull an image from Docker Hub

```bash
docker pull <image name>
```

### Create a container from an existing image

```bash
docker run -v <thư mục trên máy tính>:<thư mục trong container> -it <image name> /bin/bash
```

The command above creates a container, links a directory on the computer into the container, and opens bash inside it.

When you also need to map a port from the container out to the host, add `-p`:

```bash
docker run -v /abc:/abc -p 8080:8080 -it ubuntu /bin/bash
```

That maps port 8080 of the container to port 8080 of the current machine.

### List the images you have

```bash
docker images
```

In the output, watch these fields:

- TAG: the image name, for example duyetdev/docker-spark
- IMAGE ID: the image id stored on the system, for example 91e54dfb1179

### List running containers

```bash
docker ps          # liệt kê các container đang chạy
docker ps -a       # liệt kê các container đã tắt
```

- **CONTAINER ID**: the id of that container, for example **4cc671941ee3 **
- **NAME**: the container's own name, generated at random or set by you, for example **stupefied_blackwell **

### Start a stopped container and get back into it

If a container has stopped (it no longer shows up in `docker ps`; run `docker ps -a` to get its ID or NAME), use this to start it and get back in:

````bash
docker start <ID hoặc NAME>
docker exec -it <ID hoặc NAME> /bin/bash
``` 

### Delete a container

If a container is no longer useful, it still takes disk space after it stops. To delete it:

```bash
docker rm <ID hoặc NAME>
````

If the container is still running, you can still delete it, but add `-f` after `rm` to force-remove:

```bash
docker rm -f <ID hoặc NAME>
```

### Delete an image

Same as a container. If you no longer need an image, delete it. Use `rmi`:

```bash
docker rmi <ID hoặc NAME>
docker rmi -f <ID hoặc NAME>  # force remove
```

## End

The truth is Docker is slowly changing how a lot of developers work, and especially how admins work.

And the Docker community is growing very fast. So spend a little time and try Docker. You will feel how good it is from your own experience.

When I have time I will share a few Docker images I use a lot.
Here is a post on deploying Apache Spark, standing up a few dozen or a few hundred nodes in a few steps: [https://blog.duyet.net/2015/12/apache-spark-on-docker.html](https://blog.duyet.net/2015/12/apache-spark-on-docker.html)

References:

- Docker Official Documentation - [https://docs.docker.com/](https://docs.docker.com/)
- Docker Hub - [https://hub.docker.com/](https://hub.docker.com/)
- Kubernetes (container orchestration) - [https://kubernetes.io/](https://kubernetes.io/)

**Note (2025)**: This post was written in 2015. Docker is still an essential tool in 2025, but the ecosystem has grown a lot, with container orchestration (Kubernetes, Docker Swarm), CI/CD pipelines, and cloud-native development. The basic ideas still apply.
