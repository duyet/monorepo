---
title: "Install Odoo 8/9 on Docker"
description: "How to install Odoo 8/9 on an Ubuntu server in a few simple steps."
---

Docker is one of the packaging and install options growing fast right now. I have [introduced it](https://blog.duyet.net/2015/12/docker-la-gi-co-ban-ve-docker.html) a few times, and given a seminar on what Docker can do.

Odoo is a large system. It integrates e-commerce, ERP (enterprise resource planning), CRM (customer relationships), warehouse management, and more. You deploy it for a company at different sizes and processes, and it stays flexible. Odoo is already running at many large companies in Vietnam and around the world.

Odoo home page: [https://www.odoo.com](https://www.odoo.com/)

Below is how to install Odoo 8/9 on an Ubuntu server in a few simple steps.

![](https://3.bp.blogspot.com/-wtT1nv3Ugjw/VrGtMM6_XVI/AAAAAAAAPC8/l7qi3IkqGCg/s1600/odoo-docker-big-_495x160.jpg)

## Install Docker

I use Ubuntu 15.10. You can see how to install Docker for each OS on Docker's site: [https://docs.docker.com/engine/installation/ubuntulinux/](https://docs.docker.com/engine/installation/ubuntulinux/)

## Install PostgreSQL

PostgreSQL is installed through Docker:

```
docker run -d -e POSTGRES_USER=odoo -e POSTGRES_PASSWORD=odoo --name db postgres
```

PostgreSQL is pulled and installed automatically. User and password are both odoo.

## Install Odoo 8/9

The latest Odoo right now is Odoo 9. The official Odoo Docker image is on Docker Hub. Pull and run the Odoo image.

```
docker run -p 127.0.0.1:8069:8069 --name odoo --link db:db -t odoo
```

Install Odoo 8.0

```
docker run -p 127.0.0.1:8069:8069 --name odoo --link db:db -t odoo:8.0
```

Done. Open a browser and go to [http://localhost:8069](http://localhost:8069/)

## Going further

Stop and restart the Odoo instance

```
docker stop odoo
docker start -a odoo
```

Mount custom addons

```
docker run -v /path/to/addons:/mnt/extra-addons -p 127.0.0.1:8069:8069 --name odoo --link db:db -t odoo

```

Run several Odoo instances at the same time

```
docker run -p 127.0.0.1:8070:8069 --name odoo2 --link db:db -t odoo
docker run -p 127.0.0.1:8071:8069 --name odoo3 --link db:db -t odoo

```
