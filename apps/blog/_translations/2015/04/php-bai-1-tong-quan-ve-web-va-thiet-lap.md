---
title: "PHP: an overview of the web, and setting up an environment"
description: "More than 70% of websites in the world today are built on PHP, which is concrete proof that it is a strong, popular, easy language for building the web right now. Sites that currently use PHP as their base language include Facebook, Wikipedia, Yahoo, Photobucket, and others."
---

PHP is still one of the most popular languages for web development, used by more than 75% of websites whose server-side language is known (according to W3Techs 2024). Well-known sites that use PHP include Wikipedia, WordPress, Slack, and many other web apps.

**Note (2025):** This post was written in 2015, with the install steps from that time. The basic ideas about the web still hold, but the tools and the setup have modern updates (Docker, VS Code, PHP 8.x).
I hope that through this series on basic PHP, you can confidently build a personal site of your own in PHP.

## How a web page works

First, how a web page works. The web works on the client-server model below:

![](https://4.bp.blogspot.com/-QxU1LVBUcsA/VS6XNXt1ozI/AAAAAAAACRk/Og_wF5j7WDM/s1600/mohinh01.jpg)

In it:

- The web client you already know: web browsers.
- The web server is the computer that stores the websites.

### How it runs

1. Someone browsing the web visits http://uit.edu.vn
2. DNS determines that UIT's IP is 118.69.123.137
3. The web client's request is sent to the web server at IP 118.69.123.137.
4. The web server handles the request with PHP, and also reads the database on the database server.
5. Then it sends back an HTML page to the web browser, and the browser renders it so we can see the UIT homepage.

So, from the above, what do you need to know to have a complete website?

- The PHP language, to do the processing.
- A language to query the database (we will learn MySQL).
- HTML, the hypertext markup language (the result PHP produces and sends back to the browser).
- A bit of CSS (to set colors, layout, and so on for the page), and JavaScript.

Here are the basic ideas:

## What is PHP?

- PHP stands for Hypertext Preprocessor.
- PHP is not edible :))
- PHP syntax has a lot in common with C/C++.
- PHP is a server-side scripting language (that means it runs on the server; ask later if that is unclear) that runs on the server.
- PHP supports a lot of databases (MySQL, Informix, Oracle, Sybase, Solid, PostgreSQL, Generic ODBC, and so on).
- PHP is open-source software.

## What is HTML?

- HTML stands for Hypertext Markup Language (meaning "a language that marks up hypertext with tags").
- HTML is not a computer programming language. It is a language that uses HTML tags to represent web pages.
- ISC Courses also has a Static Web class. Pay attention and take it in parallel. To see what HTML is, press Ctrl + U :))

## What do you need to learn PHP?

- A computer.
- A web browser.
- A text editor (here I use Notepad++ or Sublime Text).
- A bit of passion.
- A notebook (go get one).

## How to install a web server on localhost

A web server is made of many pieces, such as Apache, PHP, MySQL, and so on, installed on the server.

To make learning web design convenient, we install a web server program on our own computer, so the computer becomes a localhost where we can upload sites and view pages. Below I show how to use the XAMPP toolkit to create a localhost.

## Install XAMPP on Windows

Most people use Windows. If you use Linux, contact me, or wait for a detailed guide later.

XAMPP is a bundle that already includes PHP + Apache + MySQL + Perl. Install XAMPP and you immediately have a web server for learning PHP.

1. Go to https://www.apachefriends.org/index.html and download XAMPP for Windows (139MB)

![](https://1.bp.blogspot.com/-HwHuWz4RnR0/VS6YAPe2tOI/AAAAAAAACRs/Ej7wPbfZqys/s1600/XAMPP-Installers-and-Downloads-for-Apache-Friends.png)

Download it, then run the installer to install XAMPP. Just Next, Next, ... =]]

![](https://3.bp.blogspot.com/-c05u5w1vsAk/VS6YKfrCqbI/AAAAAAAACR0/jHxJi6G_AQw/s1600/XAMPP_1.png)

![](https://3.bp.blogspot.com/-UIltvre7bd4/VS6YQ9sUBGI/AAAAAAAACR8/wM8YZ12FdN4/s1600/XAMPP_2.png)

![](https://4.bp.blogspot.com/-91ingxFr8xI/VS6YacV_VzI/AAAAAAAACSE/s6ZFBINdGyw/s1600/XAMPP_3.png)

![](https://2.bp.blogspot.com/-0PW3KP4C50Y/VS6YaH2LJSI/AAAAAAAACSM/DwNzOHlnCDU/s1600/XAMPP_4.png)

![](https://3.bp.blogspot.com/-dwjRQ3TFgPM/VS6Yac-eg0I/AAAAAAAACSI/AhSg7-Vx8jE/s1600/XAMPP_5.png)

Wait for it to finish loading. You now have a web server. Turn the server on. First run the XAMPP Control Panel. This is the panel that starts the services. We need to run Apache, and later we will also need MySQL.

Press Start to run localhost.

![](https://1.bp.blogspot.com/-sG--csszEzU/VS6YtZ48u_I/AAAAAAAACSc/gIQ9igulGuY/s1600/XAMPP_6.png)

Open a browser and type `http://localhost/` in the address bar.

Tadaaa. If you get something like this picture, it worked.
(I use a lot of other programs, so I use port 81. You just go to http://localhost/ as usual.)

![](https://1.bp.blogspot.com/-7EjLLiH8Dlw/VS6ZCyrTX6I/AAAAAAAACSs/5-uu3vV3SUs/s1600/XAMPP_7.png)

Now go to the directory where XAMPP is installed. You will see a structure like this:

![](https://2.bp.blogspot.com/-6NVz_DKATUo/VS6ZK6Af9cI/AAAAAAAACS0/AygSZVv6Rrk/s1600/XAMPP_8.png)

A PHP web page is written as many files with a `.php` extension, placed in many different directories. The `htdocs` directory is where we will store all of our PHP scripts and sites later.

### Modern alternatives to XAMPP (2025)

Besides XAMPP, you can also use more modern setups:

- **Docker + Docker Compose** — a professional approach that isolates the environment
- **Laravel Sail** — if you are learning Laravel, it comes with a dev environment
- **Laravel Valet** (macOS/Linux) — fast and simple to set up
- **PHP's built-in server** — `php -S localhost:8000` for basic learning

## Install a text editor

To write PHP you can use any text editor. **Recommendation for 2025:** use **Visual Studio Code** (VS Code) with the PHP Intelephense extension. It is free, powerful, and has a large community behind it.

Download it at: https://code.visualstudio.com/

Other choices that still work well:

- **JetBrains PhpStorm** — a professional IDE (paid)
- **Sublime Text** — a light, fast editor
- **Notepad++** — a simple editor for beginners

Pick the tool you feel most comfortable with.

## Close

At this point you have everything you need to learn PHP :))

In the next post we will look at the concepts, rules, functions, variables, constants, and so on.

While you wait for the next posts in the course, you can look at PHP material:

- **W3Schools PHP Tutorial**: https://www.w3schools.com/php/
- **PHP Official Documentation**: https://www.php.net/manual/en/
- **PHP 8.x Features**: if you are used to PHP 5.x, look into named arguments, the match expression, and attributes (new in PHP 8.x)
