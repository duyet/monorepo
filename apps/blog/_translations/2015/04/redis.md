---
title: Redis
description: "Redis is one of the database systems built in the NoSQL style. Redis is a key-value store with a lot of features, and it is widely used. Redis stands out because it supports many basic data structures (hash, list, set, sorted set, string), and it lets you script in Lua."
---

Redis is one of the database systems built in the NoSQL style. Redis is a key-value store with a lot of features, and it is widely used. Redis stands out because it supports many basic data structures (hash, list, set, sorted set, string), and it lets you script in Lua.
Besides storing key-value data in RAM with high performance, Redis also supports storing data on disk (persistent Redis), which lets you recover data when something goes wrong. Besides replication (copying between master and client), clustering (master-master backup) has also been fully developed.
To use the features Redis supports effectively, and to run Redis at its highest performance, you have to understand this storage system. That is why I decided to read the Redis source. This series of posts about Redis summarizes what I learned from reading the Redis source.

![](https://1.bp.blogspot.com/-5k958LlJol8/VSFvGnofvCI/AAAAAAAACOY/WM4CxLtpcOU/s1600/redis.png)

## How Redis came to be

First, how Redis came to be. The story starts when the author of Redis, Salvatore Sanfilippo (nickname: antirez), tried to do work that was almost impossible with a SQL database.

antirez's server received a large amount of information from many different websites through a JavaScript tracker, stored n page views for each page, and displayed them in real time for the user, along with storing a small amount of the page's display history. When the number of page views rose to thousands of pages per second, antirez could not find an approach that was really optimal for designing his database. He did realize, though, that storing a bounded list of records was not that hard. From there came the idea of storing information in RAM and managing page views as native data, with constant time for pop and push. antirez started building a prototype in C, added storing information on disk, and Redis was born.

By now the community of people who use and develop Redis is getting large. [redis.io](http://redis.io/) has become the information hub for people who work with Redis.

At this point many people will want to download it and try the Redis commands, and see how they are similar to and different from the first lessons in MySQL. This post will not focus on installing Redis or running its commands. We will focus on the traits that make Redis stand out.

## Traits that make Redis stand out

- Redis supports adding, updating, and removing data quickly
- Redis has traits like Memcached, such as:

- It stores data as key/value.
- All data is stored in memory (RAM).
- A key can expire, or not.
- It is fast and light-weight.

- Redis has many other traits and features that help when you use it and deploy it:

- Persistence
- Support for many databases
- Lookup by key
- Support for counters on integer data
- High-level data structures
- Specialized data operations
- Automatic list paging
- Master-slave replication

- Redis fetches and loads data in memory (RAM), but at a given moment the data can also be stored on disk (data in memory, but saved on disk).
- An easy difference to see is that a key is a string, but the value is not limited to a string. It can be a list, a set, a sorted set, and so on.
- Redis supports multiple databases, with many commands to automatically remove a key from one database to another.
- By default, DB 0 is selected for each connection, but when you use SELECT it can select or create another database. The MOVE operation can move an item from one DB to another automatically.
- Redis is very fast at fetching and loading data, because it supports many specialized commands.
- Redis supports master-slave scaling if we want safety, or if we want storage that can grow and shrink.

## Basic characteristics of Redis

### 1. Data model

Unlike an RDBMS such as MySQL or PostgreSQL, Redis has no tables. Redis stores data as key-value. Memcache does that too, but Memcache's data types are limited. They are not as varied as Redis, so they do not support as many operations from the user. Below is a sketch of the data types Redis uses to store a value.

- STRING: can be a string, an integer, or a float. Redis can work with a whole string, with part of a string, and it can increment or decrement integer and float values.
- LIST: a linked list of strings. Redis supports push and pop from both ends of the list, trim by offset, reading one or many items of the list, and finding and deleting a value.
- SET: a collection of strings (not sorted). Redis supports adding, reading, and deleting individual elements, and checking whether an element is in the set. Redis also supports set operations: intersect, union, and difference.
- HASH: stores a hash table of key-value pairs, where the keys are ordered randomly, not in any particular order. Redis supports adding, reading, and deleting individual elements, and reading every value.
- ZSET (sorted set): a list in which each element is a map of a string (member) and a floating-point number (score). The list is sorted by that score. Redis supports adding, reading, and deleting individual elements, and taking elements by a range of scores or of strings.

### 2. Master/slave replication

This is not an especially standout feature. Other DBMSs have it too. We mention it here to note that Redis is not behind other DBMSs on replication.

### 3. Clustering

If you use MySQL, you have to pay to use this feature. With the NoSQL DBMS family, this feature is completely free. Redis Cluster is now a stable feature and is widely used in production. Compared with the alpha version at the time of this post (2015), Redis Cluster has been fully developed and is the first choice for systems that need to scale.

### 4. In-memory

Unlike other DBMSs that store data on disk, Redis stores data in RAM, and of course reads and writes happen in RAM. Anyone in IT understands that working in RAM is much faster than on a hard disk. We will all have the same question, though: what happens to our data when the server is turned off?

Clearly, all the data in RAM is lost when you turn the server off. So how does Redis keep the data safe and still keep the advantage of processing data in RAM? We will look at how Redis stores data on disk in the next part of the post.

## Redis persistence

As mentioned above, even though it works with key-value data stored in RAM, Redis still needs to store data on disk. There are two reasons. One is to keep the data intact when something goes wrong (the server loses power) and to rebuild the dataset when you restart the server. Two is to send data to slave servers, for replication. Redis provides two main methods for saving data to disk: RDB and AOF.

### 1. RDB (Redis DataBase file)

#### How it works

RDB creates and saves a snapshot of the DB to disk after each fixed interval of time.

#### Strengths

- RDB lets you save different versions of the DB, which is very convenient when something goes wrong.
- By storing data in one fixed file, you can easily move data to other data centers and other servers.
- RDB helps optimize Redis performance. The main Redis process only does work in RAM, including the basic operations requested by the client such as add, read, and delete, while a child process handles disk I/O. This organization maximizes Redis performance.
- When you restart the server, using RDB on a large amount of data is faster than using AOF.

#### Weaknesses

- RDB is not a good choice if you want to minimize the risk of losing data as much as possible. Usually people set it up to create an RDB snapshot once every 5 minutes (or less often). So if something goes wrong and Redis cannot run, the data from the last few minutes is lost.
- RDB needs `fork()` to create a child process for disk I/O. If the data is too large, `fork()` can take time, and the server will not be able to answer client requests for a few milliseconds, or even 1 second, depending on the amount of data and the CPU.

### 2. AOF (Append Only File)

#### How it works

AOF records every write operation the server receives. Those operations are replayed when you restart the server or rebuild the original dataset.

#### Strengths

- Using AOF keeps the dataset more durable than using RDB. You can configure Redis to log each query, or once per second.
- Redis writes the AOF log by appending to the existing file, so seeking on the existing file is not needed. Also, even if only half of a command was written in the log file (the disk may have been full), Redis still has a way to manage and repair that error (`redis-check-aof`).
- Redis provides a background process that lets you rewrite the AOF file when the file gets too large. While the server still operates on the old file, a completely new file is created with the minimum number of operations needed to build the current dataset. Once the new file is written, Redis switches to logging on the new file.

#### Weaknesses

- An AOF file is usually larger than an RDB file for the same dataset.
- AOF can be slower than RDB depending on how you set the interval for saving to disk. If you set the log to once per second, though, it can reach performance comparable to RDB.
- Redis's developers have hit a bug with AOF (although it is very rare): AOF could not recreate the dataset exactly when Redis restarted. This bug has never shown up when working with RDB.

## Use RDB or AOF?

The question is, should we use RDB or AOF?

Each method has its own strengths and weaknesses, and it probably takes a lot of time working with Redis, and it depends on the application, before you pick the right one. Many people pick AOF because it keeps data intact very well. The Redis developers recommend using RDB as well, because it is very convenient for backing up the database, it speeds up restart, and it avoids the AOF bug.

Also note that Redis lets you turn off storing information on disk (no RDB, no AOF), and it also lets you use both features on the same instance. When you restart the server, though, Redis uses AOF to rebuild the original dataset, because AOF does a better job of not losing data than RDB does.

## Close

This post covered the basic characteristics of Redis, and the issues you need to keep in mind when you use Redis. In the next posts we will practice with Redis, to understand the functions of this DBMS more clearly.
