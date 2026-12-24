---
title: Install a Pre-built Apache Spark Standalone
description: "I got a lot of feedback on BigData - Install Apache Spark on Ubuntu 14.04 asking why the install was so hard and complicated. That post walks through building and installing from source."
---

I got a lot of feedback on [BigData - Install Apache Spark on Ubuntu 14.04](https://blog.duyet.net/2015/03/bigdata-cai-at-apache-spark-tren-ubuntu.html#.WS7ZxXaGP_g) asking why the install was so hard and complicated. That post walks through building and installing from source.

In practice, Spark also ships several pre-built builds that include Hadoop. Pre-built means Spark is already built and you just use it. Here is how.

> **Note (2025)**: This tutorial uses outdated versions (Java 7, older Spark versions). For current installations, use Java 11+ and the latest Spark version from the official website. The general installation steps remain similar.

![](https://4.bp.blogspot.com/-5hwfzlugnac/WS7b6rg8cQI/AAAAAAAAlDg/Rgpp6oj-lGQludEAlYo9YtOrGCeudR0zgCLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-02-05.png)

## 1. Install Java

If you do not have it yet, install it like this:

```
$ sudo apt-add-repository ppa:webupd8team/java
$ sudo apt-get update
$ sudo apt-get install oracle-java7-installer
```

## 2. Download a pre-built Apache Spark

Pick a version you like and download Apache Spark from the website: [https://spark.apache.org/downloads.html](https://spark.apache.org/downloads.html)
Remember to pick the line "Pre-built for Apache Hadoop ...."

[![](https://4.bp.blogspot.com/-NsecZC23D1I/WS7d1VcWZgI/AAAAAAAAlDs/pHrYRZlYba4PLUgYwZTItH9ryyxAmNkPACLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-14-14.png)](https://4.bp.blogspot.com/-NsecZC23D1I/WS7d1VcWZgI/AAAAAAAAlDs/pHrYRZlYba4PLUgYwZTItH9ryyxAmNkPACLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-14-14.png)

## 3. Use it

Unpack it, open a terminal in the spark directory, and use it.

Test the algorithm that estimates pi.

```
$ ./bin/run-example SparkPi 10
...
Pi is roughly 3.139484
```

[![](https://1.bp.blogspot.com/-6QnKO578d2M/WS7eoiVNlZI/AAAAAAAAlD0/3zfTpus0o30F4jvCGmQWWs00YBA_HzHLACLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-17-25.png)](https://1.bp.blogspot.com/-6QnKO578d2M/WS7eoiVNlZI/AAAAAAAAlD0/3zfTpus0o30F4jvCGmQWWs00YBA_HzHLACLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-17-25.png)

If you use PySpark, open the PySpark shell and try the WordCount example:

[![](https://3.bp.blogspot.com/-jnKjDm9Jvic/WS7kD3uIGKI/AAAAAAAAlEU/RBD0sgo5RkA_YlbCKSl4tfkc_Iof1UrDwCLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-40-48.png)](https://3.bp.blogspot.com/-jnKjDm9Jvic/WS7kD3uIGKI/AAAAAAAAlEU/RBD0sgo5RkA_YlbCKSl4tfkc_Iof1UrDwCLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-40-48.png)

Open the PySpark shell with:

```
$ ./bin/pyspark
```

WordCount result:

![](https://3.bp.blogspot.com/-IuNqKmg-HLE/WS7kTDVehrI/AAAAAAAAlEY/cN3SXy3DU9YYvFYkgV64NhNynB-xwHD1wCLcB/s1600/Screenshot%2Bfrom%2B2017-05-31%2B22-41-48.png)

Apache Spark is installed in three very simple steps. See also [Using spark-submit](https://blog.duyet.net/2015/03/bigdata-cai-at-apache-spark-tren-ubuntu.html#Sdngspark-submit) in the older post: [BigData - Install Apache Spark on Ubuntu 14.04](https://blog.duyet.net/2015/03/bigdata-cai-at-apache-spark-tren-ubuntu.html#Sdngspark-submit)

Good luck.
