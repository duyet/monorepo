---
title: Install Docker on Ubuntu
description: "Docker is an open platform for developers and sysadmins to build, package, ship, and run an app anywhere. The app runs in a lightweight container, with automation, fast clones, and a small footprint."
---

Docker is an open platform for developers and sysadmins to build, package, ship, and run an app anywhere. The app runs in a lightweight container, with automation, fast clones, and a small footprint.

[![](https://2.bp.blogspot.com/-PixuaXfP3N8/VyYNLdQQKPI/AAAAAAAAUJE/jpqCnfOYVyYaMwWBl3V2whQlLdxzU70qQCK4B/s320/docker-swarm-hero2.png)](https://blog.duyet.net/2016/05/cai-dat-docker-tren-ubuntu.html)

How to install Docker on Ubuntu.

## Ubuntu 15.04/15.10/16.04

```
sudo apt-get install -y docker.io
```

## Ubuntu 14.04/14.10

```
sudo apt-get update
sudo apt-get install curl
curl -fsSL https://get.docker.com/ | sh
```

If you want to run Docker as a non-root user, without sudo, add your user to the `docker` group:

```
sudo usermod -aG docker <your user>
```

[![](https://2.bp.blogspot.com/-Q8SGltLUeAg/VyYL31jQpXI/AAAAAAAAUHI/seScH5q1DLkJfgdGJBTZtVChC6QfgLwfwCLcB/s1600/Screenshot%2Bfrom%2B2016-05-01%2B20-59-24.png)](https://2.bp.blogspot.com/-Q8SGltLUeAg/VyYL31jQpXI/AAAAAAAAUHI/seScH5q1DLkJfgdGJBTZtVChC6QfgLwfwCLcB/s1600/Screenshot%2Bfrom%2B2016-05-01%2B20-59-24.png)

Good luck.

## References

- Image: Docker.com
- Slides: Why docker? - [https://talk.duyet.net/why-docker/](http://why-docker.talk.duyetdev.com/)
- [https://saveto.co/t/docker](https://saveto.co/t/docker)
- [What is Docker? Docker basics](https://blog.duyet.net/2015/12/docker-la-gi-co-ban-ve-docker.html#.VyYMd4N94_M)
