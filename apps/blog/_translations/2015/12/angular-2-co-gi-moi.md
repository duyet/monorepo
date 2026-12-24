---
title: What is new in Angular 2?
description: "A few days ago Angular 2 officially launched, the Beta version."
---

A few days ago Angular 2 officially launched, the Beta version. According to [thenextweb](http://thenextweb.com/dd/2015/12/16/angular-2-hits-beta-and-its-a-big-deal-for-the-future-of-the-web/), Angular 2 is supposed to be the new future of the modern web.

![](https://1.bp.blogspot.com/-ns1tQ1-Aw4E/VnZPOxT1x7I/AAAAAAAAMGI/0am16xApXRU/s1600/angularjs_logo.svg_-650x401.png)
Angular 2 has a lot that is new. At a glance: a new design, ES6, and better performance and speed.

- Performance: Angular 2 has faster change detection, template precompilation so the client renders faster, faster bootstrap time, view caching, lazy loading, lower memory use, immutable data structures, incremental loading for dependency injection, and a pile of other things that make it faster.
- Better template support. Angular 2 has a new template syntax that is easier to read, drops some directives, and fits Web Components better. Later they also want tools that report errors while you type, the way compiled languages do.
- In Angular 2 the app is split into two parts: the application layer and the render layer. That lets Angular run outside the browser, in Web Workers or even on the server.

### AtScript

AtScript is a syntax extension of ES6, and it is the language used to build Angular 2.0. You can still write an Angular 2 app in plain JavaScript / ES5.

### Templating and data binding

- Dynamic loading: this is a gap in Angular 1.0. It lets you add directives or a controller automatically.
- Templating: templates are compiled asynchronously, which speeds the app up.
- Directives: Angular 2.0 has 3 kinds of directives:

- Component Directives: reuse code (template, css, js, ...) as components.
- Decorator Directives
- Template Directives

### Routing Solution

The original Angular router was designed for a handful of route shapes. Once the app gets large, defining every route by hand becomes very hard. Angular redesigned routing so it is simpler to use.

- Simple JSON-based Route Config (configure with syntax
- Optional Convention over Configuration
- Static, Parameterized and Splat Route Patterns
- URL Resolver
- Query String Support (query strings, for example: /post?id=122)
- Use Push State or Hashchange
- Navigation Model (For Generating a Navigation UI)
- Document Title Updates
- 404 Route Handling
- Location Service
- History Manipulation

### Child Router

A child router turns each component into a smaller app, and each of those apps has its own router.

### Screen Activator

I am not clear on this one yet. I will look it up later.

### Logging

Angular 2 adds a new logging service called [diary.js](https://github.com/angular/diary.js/tree/master). It is useful for debugging and for keeping an eye on the app.

### Scope

`$scope` is removed in Angular 2.
