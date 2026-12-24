---
title: MEAN.js fullstack
description: "MEAN.js is a web application framework for Node.js. It is a stack that combines several technologies, and it helps you build a SPA (Single Page Application) quickly and easily. Let's look at it."
---

MEAN.js is a web application framework for Node.js. It is a stack that combines several technologies, and it helps you build a SPA (Single Page Application) quickly and easily. Let's look at it.

## MEAN.js — what does it mean?

MEAN.js is the combination of MongoDB, the ExpressJS framework, and AngularJS.  
MEAN stands for **M**ongoDB + **E**xpressJS + **A**ngularJS + **N**odeJS.

![](https://3.bp.blogspot.com/-5rfaJD0WbCQ/VT5I0zIo48I/AAAAAAAACbA/Z3PvVUVO7Vo/s1600/meanjs-intro.png)

![MEAN.js is one unified stack](https://4.bp.blogspot.com/-733zSU8O2Ks/VT5KUPiciZI/AAAAAAAACbo/XdgpOsbRnsE/s1600/MEAN.io_vs_MEAN.JS_logos.png)

### 1. MongoDB

MongoDB is a NoSQL database.

NoSQL is a generation of databases whose main traits are non-relational, distributed, and open source, with horizontal scalability. They can store and process anything from a very small amount of data up to extremely large data, into the petabytes, in a system that needs high load tolerance and high fault tolerance, with low hardware requirements.

![](https://2.bp.blogspot.com/-9P59a2PDl-8/VT5JZdFLQAI/AAAAAAAACbI/TzA9efeYMso/s1600/mongodb_logo.png)

Mongo's main goal is to keep the friendly traits of SQL. So the queries look quite a lot like SQL, which makes MongoDB a good fit for programmers who are used to the SQL query language. MongoDB has a large set of features and high performance, with rich data types, many queries, and less time spent modeling objects during development.

MongoDB is used best when you need dynamic queries and speed on a large database, because besides fast reads, its writes are very fast. MongoDB supports search by field, by result range, and by syntax. Queries can return the fields specified in the document, and they can also include JavaScript functions the user has not defined yet. Like relational databases, any field in MongoDB can be indexed.

MongoDB also supports the master-slave model, and sharding.

MongoDB uses a process to handle data requests, manage the data format, and do the management work underneath. That process is `mongod`, the main process. For horizontal scaling with the sharding storage model, MongoDB provides a service that handles queries from the application tier and finds where the data lives in the cluster of shard nodes. That service is called `mongos`.

### 2. ExpressJS

Express is a web application framework for Node.js. It provides strong features for building a real web application, or a hybrid one.

![](https://3.bp.blogspot.com/-9sNw-vESVqI/VT5Jp2o70iI/AAAAAAAACbQ/Qmsr8v1wr3Q/s1600/68747470733a2f2f692e636c6f756475702e636f6d2f7a6659366c4c376546612d3330303078333030302e706e67.png)

ExpressJS is the most popular and most widely used framework on Node.js, built on Sinatra's syntax. The idea behind ExpressJS is a light framework that is easy to approach, for developing web apps from small to large, or hybrid.

Express can also be used to build a strong, user-friendly API, because it provides a lot of HTTP utilities and middleware for connecting things.

### 3. AngularJS

AngularJS started in 2009. Programmer Misko Hevery at Google wrote it as a "just for fun" project. Misko and the team at the time were on a Google project called Google Feedback. With AngularJS, Misko cut the front-end code from 17,000 lines down to about 1,500. With that success, the Google Feedback team decided to develop AngularJS as open source. From the GitHub numbers I saw, the AngularJS project currently has nearly 11,000 followers and more than 2,000 forks.

HTML technology supports static web pages well, the kind you had before the year 2000. When you build a site with PHP, Node/Express, or Ruby, it is still a static page whose content changes when you send a request to the server, and the server renders a page with the matching content. A lot has changed since HTML5, especially with backing from big companies such as Google, Yahoo, and Facebook, and a large open-source community gathered around it.

![](https://1.bp.blogspot.com/-vnTxzXBRh4w/VT5J2NH3wBI/AAAAAAAACbY/42l-erQVw-g/s1600/angularjs-logo.png)

### 4. NodeJS

Node.js is a platform built on the "V8 JavaScript engine", written in C++ and JavaScript. The platform was developed by Ryan Lienhart Dahl in 2009.

At this point a lot of application developers like it, and it is still a very new platform. It is the second most-watched project on GitHub.org, it has quite a few followers in a group on Google.com, and more than 15,000 modules have been published on NPM (that idea is introduced later). All of that shows Node.js is a new and interesting platform for developing web applications and server applications. Node.js also looks like it could be an attractive platform that replaces traditional platforms such as Apache, PHP, Python, and so on.

Node.js is a platform for writing server-side JavaScript applications, not like the JavaScript we usually write in the browser. With the JavaScript language and asynchronous I/O, it is a strong platform for developing realtime applications.

![](https://1.bp.blogspot.com/-KC5payxdP9Y/VT5KBt_nzNI/AAAAAAAACbg/wykU1hHPyV0/s1600/nodejs_logo_green.jpg)
