---
title: Twitter Bootstrap
description: "In the previous post I introduced Bootstrap's grid system, which helps you build a layout and a responsive interface for a site. Bootstrap also pre-styles every HTML tag, so if you want something fast you may not need to write any extra CSS. Next I will walk through what components are and how to use them."
---

**Note**: This article covers Bootstrap 3 (2014). Bootstrap is now at version 5+ (2021). While the concepts remain valuable, the code examples use deprecated syntax. Refer to the [Bootstrap 5 documentation](https://getbootstrap.com/) for modern implementations.

---

In the previous post I introduced Bootstrap's [grid system](https://blog.duyet.net/2015/04/gioi-thieu-ve-responsive-web-design-va-grid-system-trong-twitter-bootstrap.html), which helps you build a layout and a responsive interface for a site. Bootstrap also pre-styles every HTML tag, so if you want something fast you may not need to write any extra CSS. Next I will walk through what components are and how to use them.

## What are components?

Put simply, Bootstrap has already built the pieces people use often, and styled them with CSS. To use one, go to the Bootstrap 3 Components page, look at the code, and drop it into your HTML.

The Components page has a lot of ready-made pieces you have already seen: Glyphicons, Dropdowns, Button groups, Navs, Breadcrumbs, and more.

## How to use components

I will only walk through a few examples, because every component already has clear code and a demo on the [Bootstrap Components](https://getbootstrap.com/docs/3.3/components/) page.

![](https://1.bp.blogspot.com/-TAp70-55a34/VT3u2ezvzzI/AAAAAAAACaA/L32plzw7ZWY/s1600/bs-components-intro.png)

Now I will do one example to show how you bring it into a page.

Example: build a navbar.

First go to the Bootstrap Components page and pick Navbar: [https://getbootstrap.com/docs/3.3/components/#navbar](https://getbootstrap.com/docs/3.3/components/#navbar)

![](https://1.bp.blogspot.com/-TVHoV9o1TkA/VT3vp62oFII/AAAAAAAACaI/FRssZ3OUf3Y/s1600/bs-navbar-demo.png)

The Components page has many sections: an introduction, examples, code, and so on. If you can read English, fine. If not, you only need to look at the demo and copy the code. Keep its classes and structure, or adjust them to fit the page you are designing.

Edit the nav-brand content, the links, and so on, so they fit. In the example below I combine a navbar and a jumbotron.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Navbar Template for Bootstrap</title>

    <!-- Bootstrap core CSS -->
    <link
      rel="stylesheet"
      href="https://maxcdn.bootstrapcdn.com/bootstrap/3.3.4/css/bootstrap.min.css"
    />

    <style>
      .navbar {
        margin-top: 20px;
      }
    </style>

  </head>

  <body>
    <div class="container">
      <!-- Static navbar -->
      <nav class="navbar navbar-default">
        <div class="container-fluid">
          <div class="navbar-header">
            <button
              type="button"
              class="navbar-toggle collapsed"
              data-toggle="collapse"
              data-target="#navbar"
              aria-expanded="false"
              aria-controls="navbar"
            >
              <span class="sr-only">Toggle navigation</span>
              <span class="icon-bar"></span>
              <span class="icon-bar"></span>
              <span class="icon-bar"></span>
            </button>
            <a class="navbar-brand" href="#">LvDuit</a>
          </div>
          <div id="navbar" class="navbar-collapse collapse">
            <ul class="nav navbar-nav">
              <li class="active"><a href="#">Home</a></li>
              <li><a href="#">About</a></li>
              <li><a href="#">Contact</a></li>
              <li class="dropdown">
                <a
                  href="#"
                  class="dropdown-toggle"
                  data-toggle="dropdown"
                  role="button"
                  aria-expanded="false"
                  >Dropdown <span class="caret"></span
                ></a>
                <ul class="dropdown-menu" role="menu">
                  <li><a href="#">Action</a></li>
                  <li><a href="#">Another action</a></li>
                  <li><a href="#">Something else here</a></li>
                  <li class="divider"></li>
                  <li class="dropdown-header">Nav header</li>
                  <li><a href="#">Separated link</a></li>
                  <li><a href="#">One more separated link</a></li>
                </ul>
              </li>
            </ul>
            <ul class="nav navbar-nav navbar-right">
              <li class="active"><a href="#">Login</a></li>
              <li><a href="#">Register</a></li>
            </ul>
          </div>
          <!--/.nav-collapse -->
        </div>
        <!--/.container-fluid -->
      </nav>

      <!-- Main component for a primary marketing message or call to action -->
      <div class="jumbotron">
        <h1>Hi, My name is Van-Duyet Le</h1>
        <p>
          This example is a quick exercise to illustrate how the default, static
          navbar and fixed to top navbar work. It includes the responsive CSS
          and HTML, so it also adapts to your viewport and device.
        </p>
        <p>
          <a class="btn btn-lg btn-primary" href="#" role="button"
            >See more &raquo;</a
          >
        </p>
      </div>
    </div>
    <!-- /container -->
  </body>
</html>
```

Result:

![](https://2.bp.blogspot.com/-d8IFTRjmzA8/VT3zMGxRpxI/AAAAAAAACac/qjghCLUV9f0/s1600/bs-components-demo.png)

Read the extra sections in the Bootstrap guide if you want to customize further with the built-in classes. Read through: Alignment, Headers, Disabled menu items.
You can understand more by reading the Bootstrap docs and looking at the examples.

## Close

Using Bootstrap's components is honestly pretty easy and fast. There are also a few sites that extend the number of these components a lot. All of it is free, and you only need to copy it and use it.
