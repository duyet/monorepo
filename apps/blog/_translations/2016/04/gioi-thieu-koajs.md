---
title: Introducing Koa.js
description: "If you write Node.js, you already know Express. Koa.js is another framework worth a look: fast, and easy to use."
---

If you write Node.js, you already know Express. So today I want to introduce another framework that is pretty good, fast, and easy to use: [Koa.js, next generation web framework for node.js](http://koajs.com/).

[![](https://4.bp.blogspot.com/-sCicwYtVpcY/VyS-dwEy4YI/AAAAAAAAUBM/5Q1QZ6zVR5YcsV7lgN8MYWfkZvrz6AXtgCK4B/s1600/Screen-Shot-2014-04-11-at-7.49.09-AM.png)](https://blog.duyet.net/2016/04/gioi-thieu-koajs.html)

## What is Koa.js?

Koa is a Node.js web framework, written by the Express team. Koa uses a lot of new ES6 features. It was considered unstable on Node.js below 4.0, but [Node v6 just shipped](https://blog.duyet.net/2016/04/ra-mat-nodejs-v6.html), which makes Koa a stronger and more stable framework.

Koa.js needs Node.js v4.0 or newer. Versions before 4.0 also need the `--harmony` flag to turn on the extended JavaScript features (specifically generators).

```
node --harmony app.js
```

## Why use Koa

As the tagline says, Koa is a next-generation web framework. [Koa](http://koajs.com/) mostly leans on JavaScript ES6 generators.
This post explains generators: [function\* and yield in a JavaScript generator function](https://blog.duyet.net/2016/02/generator-function-javascript.html#.VyTAS4N94_M)

Two other things it does well: middleware stacked in layers, and better error handling. What I like when I use it is that the code stays light. The app stays small and easy to follow.

## Hello world

Install Koa with npm.

```
$ npm install koa
```

Create `app.js` with:

```
var koa = require('koa');
var app = koa();

app.use(function *(){
  this.body = 'Hello World';
});

app.listen(3000);
```

Start the web server:

```
$ node app.js
```

Open [http://localhost:3000](http://localhost:3000/)

## yielding to \*

Koa is built on co, which handles generators. Instead of callbacks, the syntax stays simple and clean.
Read more on generators and co-routines here: [https://medium.com/code-adventures/174f1fe66127](https://medium.com/code-adventures/174f1fe66127)

A quick example. In Express, the only way to read from a database used to be a callback like this:

```
function(req, res) {
  db.getUser(function(err, u) {
    if (err) return res.status(404).send(err);
    res.send(u)
  });
}
```

That is before you hit [callback hell](https://strongloop.com/strongblog/node-js-callback-hell-promises-generators/), callbacks nested inside callbacks, each one waiting on the next.
With Koa:

```
function *(next) {
  var user = yield db.getUser();
  this.body = user;
}
```

Koa lets you follow the data flow directly. The first thing you notice is that you do not need a callback. Koa also works with a lot of `co-*` packages, another way to deal with async work in Node.js. I will go deeper on co another time.

## Cascading Middleware

If you have used Promises or another control-flow library, everything goes down one path, or you throw and catch a callback. Koa middleware works differently, and it is stronger.

The homepage puts it this way: Koa yields "downstream", then control flows back "upstream".

To see it, look at this logging example:

```
app.use(function *(next){
  var start = new Date;
  yield next;  // <--- yields "downstream"
  var ms = new Date - start;
  console.log('%s %s - %s', this.method, this.url, ms);
});
```

`start` stores the start time. The app then yields "downstream" to the router and the controllers that handle the request, until they finish. Control comes back to this middleware, it computes how long that took, and logs it.

Another example: the response is built in more than one place. In Express that gets a lot more complicated, and you usually need a template engine (Handlebars, and so on).

```
app.use(function *() {
  this.body = "...header stuff";
  yield saveResults();
  //could do some other yield here
  this.body += "...footer stuff"
});

function saveResults*() {
  //save some results
  this.body += "Results Saved!";
  //could do some other yield here
}
```

The full middleware guide is here: [https://github.com/koajs/koa/blob/master/docs/guide.md](https://github.com/koajs/koa/blob/master/docs/guide.md)

## Koa stays lightweight

Express ships with a pile of middleware already installed. Koa aims to be a small core, so it ships with no middleware at all.

You install what you need: routing, body parsing, basic auth, static files, templates, and so on. The list is on the wiki: [https://github.com/koajs/koa/wiki](https://github.com/koajs/koa/wiki)

A few worth installing:

- [koa-static](https://github.com/koajs/static)
- [koa-router](https://github.com/alexmingoia/koa-router)
- [koa-body-parser](https://github.com/thomseddon/koa-body-parser)
- [co-views](https://github.com/visionmedia/co-views)
- [co-request](https://github.com/leukhin/co-request)
- [koa-passport](https://github.com/rkusa/koa-passport)
- [koa-session](https://github.com/koajs/session)
- ...

## Next

Koa is small, so other frameworks build on it and fill in what it leaves out:

- [api-boilerplate](https://github.com/koajs/api-boilerplate) - an API application boilerplate
- [koa-generator](https://github.com/base-n/koa-generator) - Koa' application generator just like express-generator(support 1.x && 2.x)
- [koala](https://github.com/koajs/koala) - a more feature-rich version of Koa (ships with a lot of useful middleware already wired up)
- [koan](https://github.com/soygul/koan) - Full stack JavaScript Web development boilerplate with Koa and Angular
- [surface](https://github.com/zedgu/surface) - A tiny middleware of RESTful API for koa
- ...

If you are new, start with koala or koan.

## References

- Homepage - [http://koajs.com](http://koajs.com/)
- Koa github - [https://github.com/koajs/koa](https://github.com/koajs/koa)
- [Koajs.in](http://koajs.in/) - A complete, easy to view Koa documentation
- [A look at callbacks vs generators vs coroutines](https://medium.com/@tjholowaychuk/callbacks-vs-coroutines-174f1fe66127#.w70iawu11)
- [Beyond Node.js Express: An Intro to Koa.js and a Preview of Zones](https://strongloop.com/strongblog/node-js-express-introduction-koa-js-zone/)
