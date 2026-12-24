---
title: "Node.js: packages every Node.js developer should know"
description: "Node.js modules (npm modules) let Node.js developers build apps extremely fast, because most of the work is already handled by a module. Below I list the modules anyone starting to learn Node.js should know."
---

> **⚠️ Note (2025)**: This post was written in 2015. Many of the packages here are no longer recommended for new projects. Check the note next to each package for an update.

Node.js modules (npm modules) let Node.js developers build apps extremely fast, because most of the work is already handled by a module. Below I list the modules anyone starting to learn Node.js should know.

1. [express](https://www.npmjs.com/package/express) (Fast, unopinionated, minimalist web framework) - One of the most used modules (or frameworks). Express is the frame you use to stand up web apps on Node.js. You can customize the router, controller, and so on quite easily.
2. [async](https://www.npmjs.com/package/async) (Higher-order functions and common patterns for asynchronous code) - Node.js runs async, with callbacks. That is one of its strengths. It is also misery for most beginners, because you cannot keep the async flows under control. Async is a module that flattens that: it runs functions one after another. **[Note 2025: outdated. Use native `Promise` and `async/await` instead]**
3. [lodash](https://www.npmjs.com/package/lodash) (The modern build of lodash modular utilities) - lodash gives your JavaScript and Node.js apps more reach, with extra functions for strings, arrays, objects, and so on.
4. [underscore](https://www.npmjs.com/package/underscore) (JavaScript's functional programming helper library.) - Like lodash, underscore works on the frontend and the backend. Two different authors, but the features are basically the same. **[Note 2025: outdated. Prefer lodash, or native JS methods]**
5. [bower](https://www.npmjs.com/package/bower) (The browser package manager) - a manager for frontend assets (css, js, ...), built by Twitter. Bower makes it very easy to manage, update, and install frontend libraries, with one command. **[⚠️ DEPRECATED 2017 - do NOT use it for a new project. Use npm/yarn or a modern bundler (Vite, Webpack, esbuild)]**
6. [moment](https://www.npmjs.com/package/moment) (Parse, validate, manipulate, and display dates) - helper functions to handle, calculate, validate, and display time in JavaScript. **[Note 2025: the maintainers do not recommend it for new projects. Replace it with date-fns, Day.js, or the js-Temporal API]**
7. [mysql](https://www.npmjs.com/package/mysql) (A node.js driver for mysql. It is written in JavaScript, ...) - mysql.js makes it easy to connect to a MySQL database from Node.js. **[Note 2025: look at mysql2/promise for better support and type safety]**
8. [grunt](https://www.npmjs.com/package/grunt) (The JavaScript Task Runner) - Grunt automates work you would otherwise repeat. You can make it minify js and css, clean temp files, migrate the database, check for errors, then start the web server. **[Note 2025: outdated. Use Turbo, Vite, Webpack, esbuild, or npm scripts instead]**
9. [socket.io](https://www.npmjs.com/package/socket.io) (node.js realtime framework server) - Socket.io builds realtime apps over a socket connection.
10. [mongoose](https://www.npmjs.com/package/mongoose) (Mongoose MongoDB ODM) - mongoose ships helpers that talk to MongoDB easily.

To be continued... I will try to extend this list. Each new package will get its own intro and a concrete guide later.
