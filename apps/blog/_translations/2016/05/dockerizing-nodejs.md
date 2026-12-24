---
title: Package and Deploy a Node.js App with Docker
description: "A basic walkthrough of packaging a Node.js app and building a Docker image for it."
---

[Docker showed up](https://blog.duyet.net/2015/12/docker-la-gi-co-ban-ve-docker.html#.VyYMd4N94_M) as a way to package, ship, and run an app quickly and simply. With Docker, people on the team (and anyone who wants to try the project) can stand the app up without spending much time. The sysadmin's job gets lighter too.

Below I walk through packaging a Node.js app and building a Docker image for it, the basic way.

[![](https://1.bp.blogspot.com/-PdJFod9lQSU/VyYyDa_nEnI/AAAAAAAAUaE/CpGySWOh_TMGvZGjYqpcSHtTft7yi7tjwCK4B/s400/1-_MtS4HqN2srTcrSyet61DQ.jpeg)](https://blog.duyet.net/2016/05/dockerizing-nodejs.html)

## Install Docker

I use Ubuntu. [See how to install Docker on Ubuntu](https://blog.duyet.net/2016/05/cai-dat-docker-tren-ubuntu.html). For other platforms, use the guide on the Docker site ([https://docs.docker.com/engine/installation/](https://docs.docker.com/engine/installation/)).

## Prepare the app you want to package

Get the Node.js app ready. Here I use the [source](https://github.com/saveto-co/saveto) of [https://saveto.co](https://saveto.co/), written with [Koa.js](https://blog.duyet.net/2016/04/gioi-thieu-koajs.html). Download it here: [https://github.com/saveto-co/saveto](https://github.com/saveto-co/saveto)

Every Node.js app has to have a `package.json`. It lists the packages you need, plus the name, version, and other details.

```
{
  "name": "quick-koa",
  "version": "1.0.0",
  "description": "Quick by Koa",
  "main": "app.js",
  "scripts": {
    "start": "node app.js"
  },
  "keywords": [
    "Quick",
    "shorten",
    "link",
    "jslab",
    "duyetdev"
  ],
  "homepage": "http://saveto.co",
  "repository": "git://github.com/duyet/quick.git",
  "author": "Van-Duyet Le <me@duyet.net>",
  "license": "MIT",
  "dependencies": {
    "bcrypt-nodejs": "0.0.3",
    "co": "^4.6.0",
    ...
    "validator": "^4.8.0"
  },
  "devDependencies": {
    "nodemon": "^1.8.1"
  }
}
```

[Saveto.co](http://saveto.co/) also has a `bower.json` that lists the frontend libraries it uses.

## Create a Dockerfile

The `Dockerfile` describes the steps Docker uses to build the app image, and which layers go into it.

```
touch Dockerfile
```

Open `Dockerfile` in an editor. First, say which base image the app builds on. saveto.co needs Node.js >= v4.0, so I use the stable Node.js 5.11 image. The Node.js images are [listed here](https://hub.docker.com/_/node/).

```
FROM node:5.11
```

`MAINTAINER` says who built the image.

```
MAINTAINER Van-Duyet Le <me@duyet.net>
```

Next, create the directory that holds the source inside the container:

```
# Create app directory
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app
```

The base image is Node.js, so NPM is already there. Next I copy `package.json` in and install the packages the app needs:

```
# Install app dependencies
COPY package.json /usr/src/app/
RUN npm install
```

Use `COPY` to put the rest of the source into the container:

```
# Bundle app source
COPY . /usr/src/app
```

Install Bower, then run it for the frontend libraries.

```
# Install and run Bower
RUN npm install -g bower
RUN bower install
```

Saveto.co listens on port `6969` by default. I use `EXPOSE` to open port 6969 on the container. Swap `6969` for your app's port:

```
EXPOSE 6969
```

Last, and most important, the command that starts the Node.js app. `CMD` runs `npm start`, which starts `node app.js` as defined in `package.json`.

```
CMD [ "npm", "start" ]
```

The finished Dockerfile looks like this:

```
FROM node:5.11

MAINTAINER Van-Duyet Le <me@duyet.net>

# Create app directory
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app

# Install NPM
COPY package.json /usr/src/app/
RUN npm install

# Bundle app source
COPY . /usr/src/app

# Install and run Bower
RUN npm install -g bower
RUN bower install

EXPOSE 6969

CMD ["npm","start"]
```

## Build the image

`cd` into the directory with the Dockerfile and run the command below. `--tag` names the image so you can remember it. Do not drop the dot at the end.

```
$ docker build -t duyetdev/saveto .
```

[![](https://4.bp.blogspot.com/-jD52kEZB4-8/VyYuFInnraI/AAAAAAAAUZ0/-c21J642VJoPF0pHN44nNf1owMfg7F1rACLcB/s1600/Screenshot%2Bfrom%2B2016-05-01%2B23-25-04.png)](https://4.bp.blogspot.com/-jD52kEZB4-8/VyYuFInnraI/AAAAAAAAUZ0/-c21J642VJoPF0pHN44nNf1owMfg7F1rACLcB/s1600/Screenshot%2Bfrom%2B2016-05-01%2B23-25-04.png)

After the build succeeds, list the images:

```
root@duyet:~/saveto# docker images

REPOSITORY                         TAG                 IMAGE ID            CREATED             SIZE
node                               5.11                8593e962b570        9 days ago          644.3 MB
duyetdev/saveto                    latest              5e8c25e32c8b        5 minutes ago       1.067 GB

```

## Run the image

`-d` runs the container in the background. `-p` maps a port on the real machine (public) to a port on the container (private).

```
root@duyet:~/saveto# docker run -p 6969:6969 -d duyetdev/saveto
62cd21863c2fce3a1e9076d07c68fb32c0172d37c5fb9f2ea536a16a12fa527b
```

`62cd21863c2fce3a1e9076d07c68fb32c0172d37c5fb9f2ea536a16a12fa527b` is the container ID.
List running containers and read the logs:

```
# Get container ID
$ docker ps

# Print app output
$ docker logs <container id>

```

If you need a shell in the running container:

```
# Enter the container
$ docker exec -it <container id> /bin/bash
```

Test it in a browser: [http://localhost:6969](http://localhost:6969/)

![](https://4.bp.blogspot.com/-lBI9EPH-ck4/VyYy72_trTI/AAAAAAAAUaM/O8qnBPlgyv4oWGDEqs2O5zXiE6aRIfmHwCLcB/s1600/Screenshot%2Bfrom%2B2016-05-01%2B23-45-24.png)

Good luck.

## Further reading

- [Dockerizing a Node.js web app](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
- [What is Docker? Docker basics](https://blog.duyet.net/2015/12/docker-la-gi-co-ban-ve-docker.html#.VyYMd4N94_M)
- [Install Docker on Ubuntu](https://blog.duyet.net/2016/05/cai-dat-docker-tren-ubuntu.html)

(Image: Airpair)
