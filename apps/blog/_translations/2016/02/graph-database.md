---
title: "Graph Database"
description: "In the previous post I talked about columnar databases and graph databases. The goal was to compare them and go deeper on graph databases. Next is processing a graph database with big data."
---

In [the previous post](https://blog.duyet.net/2016/02/columnar-database-va-graph-database.html) I talked about columnar databases and graph databases. The goal was to compare them and go deeper on graph databases. Next is processing a graph database with big data.

![](https://2.bp.blogspot.com/-Wq61rnHCVQk/VrHL_XD9alI/AAAAAAAAPEE/8DjlqxdZ5dE/s400/Wikipedia_multilingual_network_graph_July_2013.svg.png)

## Graph

A graph is a set of objects called vertices, connected by edges. A graph is usually drawn as a set of points (vertices, nodes) connected by line segments (edges). Depending on the application, some edges can have a direction. ([Wikipedia](<https://vi.wikipedia.org/wiki/%C4%90%E1%BB%93_th%E1%BB%8B_(l%C3%BD_thuy%E1%BA%BFt_%C4%91%E1%BB%93_th%E1%BB%8B)>)).

## Graph Database

A graph database describes and stores data as a graph. It is visual, and easy to query.
Of course a graph database has pros and cons, and cases where you should and should not use it.

## When to use a graph database

Back to relational databases. We are used to the traditional way of representing each relationship. For problems that need many relationships, a relational database is not a good store, because:

- Representing relationships as tables is not visual.
- Joins are expensive, especially with data that is complex, large, or extremely large.

A graph database links entities (the vertices) directly. A graph answers a lot of data questions more efficiently than a relational database, and visualizing data in a graph is much better than in a relational database.

![](https://4.bp.blogspot.com/-fjwcIPd8oCM/VrHNkZLzGMI/AAAAAAAAPEQ/Fu4htLwQhN0/s400/friend-rd.png)

Say you have a relational database of users and their friends. It gets complicated and expensive if you want to answer:

- Who is a friend of a friend of Alice.
- Who is a mutual friend of Alice and Bob.
- Suppose Alice does not know Bob. Who do they have to go through to meet as quickly as possible.

A graph database answers those questions in a very direct, simple way.

## Neo4j

Neo4j is one of the most popular graph databases right now.

![](https://3.bp.blogspot.com/-0eUtOmtDumg/VrHSmZ1ejwI/AAAAAAAAPEg/ZZZ0x6kuGTE/s400/neo4j-logo-2015.png)

Conventions:

- A vertex in Neo4j

- is written as (A)
- can have many properties as key:value
- can have one or more labels (B: Person): B has the label Person

- An edge in Neo4j

- is written as -[rel]-
- can have many properties as key:value
- has exactly one edge type: (a)-[rel:KNOW]-(b) means a and b are linked by the edge rel, of type KNOW
- can have a direction: (a)-[rel:KNOW]->(b)

### Install Neo4j

Download the latest Neo4j from the home page: [https://neo4j.com](https://neo4j.com)

Start Neo4j with bin/neo4j start

Open http://localhost:7474 to use it and run queries.

## Neo4j in a big data environment

If you store a graph in Neo4j, the whole graph has to live on a single machine. That is a large weakness of Neo4j. Storing a big graph, with a lot of vertices and edges, in Neo4j is very hard.

In 2010 Google published a paper on [Pregel](https://kowshik.github.io/JPregel/pregel_paper.pdf), an efficient model for processing a big graph. Two years later, Apache released a new open source library that implements Pregel: [Apache Giraph](https://giraph.apache.org/), on the Hadoop ecosystem.

That is the way to store and process problems that involve a big graph.

I will cover Giraph in a later post.
