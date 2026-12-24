---
title: "Big Data: Columnar Databases and Graph Databases"
description: "As I said about big data, we have different kinds of data and we need to store them in a database. Big data can be processed and stored on many kinds of databases. Here is a little about columnar databases and graph databases."
---

> **Note:** This post was published in 2016. While the database concepts remain timeless and relevant in 2025, for current implementations see modern solutions like DuckDB, Apache Arrow (columnar), and Neo4j (graph databases).

As I said about big data, we have different kinds of data and we need to store them in a database. Big data can be processed and stored on many kinds of databases. Here is a little about columnar databases and graph databases.

![Example Graph Database](https://1.bp.blogspot.com/-NNyJ44vDSBs/VrHI1EhZvvI/AAAAAAAAPD0/C_-Fxe4gF_k/s640/example-graph.jpg)

**Source:** W3.org Graph Database Concepts

## Columnar Databases

A relational database is a row store database, or a row oriented database. Columnar databases are column oriented, or column store, databases.
With a columnar database, you can add data by adding a new column. HBase is one of the most common columnar databases. It uses the Hadoop file system (HDFS) and MapReduce for storage. Remember this is not a good choice for every application. Columnar databases help when the database has a large volume of data that is collected and processed.

## Graph Databases

A graph database is a better fit when the data is tightly linked. This database has a node-relationship structure. Nodes and relationships hold a key-value pair where the data is stored.

The biggest advantage is faster navigation across relationships.

For example, Facebook uses a graph database to list and illustrate the different relationships between users. Neo4j is one of the most popular open source graph databases. One downside of a graph database is that it cannot self-reference (self joins in an RDBMS).
