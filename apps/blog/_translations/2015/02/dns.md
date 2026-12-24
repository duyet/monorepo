---
title: What is DNS?
description: "DNS stands for Domain Name System, a name-resolution system invented in 1984 for the Internet. You can think of DNS as a phone book for finding things on the Internet, by translating a computer's host name into an IP address."
---

DNS stands for Domain Name System. It is the domain name resolution system, invented in 1984 for the Internet. You can think of DNS as a "phone book" for finding things on the Internet, by translating a computer's host name into an IP address:

- The name in the book is the domain.
- The phone number is the IP address.

## What DNS does

Every website has a name (a domain name, or a URL path: Universal Resource Locator) and an IP address.
An IP address is four groups of numbers separated by dots. When you open a web browser and type a website name, the browser goes straight to that website. You do not have to type the site's IP address.
"Translating" a domain name into an IP address, so the browser can understand it and reach the website, is the job of a DNS server. DNS servers help each other translate an "IP" address into a "name" and the other way around.
Users only have to remember the "name". They do not have to remember the IP address (an IP address is a set of numbers that is hard to remember).

## How DNS works

- Each service provider runs and maintains its own DNS server, made of machines inside that provider's own part of the Internet. That means if a browser looks up the address of a website, the DNS server that resolves that website name has to be the DNS server of the organization that manages the website, not some other organization's (some other provider's).
- ICANN (Internet Corporation for Assigned Names and Numbers) is responsible for managing domain names and DNS servers worldwide (this used to be INTERNIC). Domain registrars and DNS service providers work under ICANN's oversight. These organizations only manage DNS servers and register domain names. They do not resolve a name for each specific address.
- DNS can query other DNS servers to get a name that has already been resolved. The DNS server for each domain usually does two different jobs. First, it resolves names from machines inside the domain to Internet addresses, both inside and outside the domain it manages. Second, it answers outside DNS servers that are trying to resolve names inside the domain it manages.
- A DNS server can remember names it just resolved, so it can use them for the next lookup. How many resolved names it keeps depends on the size of that DNS.

## How to use DNS

DNS servers translate at different speeds. Some are fast, some are slow, so you can pick a DNS server for yourself.
You have a few choices. Use the default DNS of your service provider (your internet provider). In that case you do not fill a DNS address into the network connections on your machine. If you use a different DNS server (free or paid), you fill that DNS server address into the network connections. A DNS server address is also four groups of numbers separated by dots.
