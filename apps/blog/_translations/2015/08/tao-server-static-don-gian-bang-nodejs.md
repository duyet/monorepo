---
title: "Node.js: a simple static server"
description: "With the package below you can stand up a simple static server in Node.js."
---

English version: [https://blog.duyet.net/2015/08/nodejs-create-simple-static-server-with.html](https://blog.duyet.net/2015/08/nodejs-create-simple-static-server-with.html)

> Note: This tutorial uses the `static-html-server` package. For modern alternatives in 2025, consider using `npx http-server`, Vite preview mode, or other lightweight server solutions.

## Install

```bash
$ npm install static-html-server -g
```

## Make a folder for the html and css files

I made a project folder at ~/project/test-static-server with two files inside:

- index.html
- style.css

![](https://2.bp.blogspot.com/-6e-BntuJcuY/VccJShY74fI/AAAAAAAACtQ/AEgG4pJeriE/s1600/test-html-server.png)

## Start the server

Start it with:

```bash
$ static-html-server -p 8888 -r ~/project/test-static-server
```

Where:

- -p 8888 is the server port.
- -r ~/project/test-static-server is the path to the project root.

Open a browser and go to http://localhost:8888

![](https://2.bp.blogspot.com/-FiaZHjDZeWQ/VccLGm3k_BI/AAAAAAAACtc/0qxhWNca8Bw/s1600/test-simple-server-view.png)

Good luck.

## Alternatives for 2025

If you're looking for modern alternatives, here are some options:

- **`npx http-server`** - Quick and simple static server (no installation needed)
- **`npx vite --host`** - Modern build tool with preview mode
- **Built-in Node.js modules** - Use `http` module directly
- **`npx live-server`** - Adds live reload to static files

## Github Project

Github repo: [https://github.com/duyet/static-html-server](https://github.com/duyet/static-html-server)

Issues: [https://github.com/duyet/static-html-server/issues](https://github.com/duyet/static-html-server/issues)
