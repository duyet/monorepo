---
title: Installing Apache Spark on Ubuntu 14.04
description: "While looking into Big Data for a few projects, I decided to pick Apache Spark instead of Hadoop. According to the Apache Spark homepage, it is more than 100x faster than Hadoop MapReduce when it runs in memory, and more than 10x faster when it runs on disk. It works with most distributed databases (HDFS, HBase, Cassandra, ...). You can use Java, Scala, or Python to implement algorithms on Spark."
---

While looking into Big Data for a few projects, I decided to pick Apache Spark instead of Hadoop. According to the Apache Spark homepage, it is more than 100x faster than Hadoop MapReduce when it runs in memory, and more than 10x faster when it runs on disk. It works with most distributed databases (HDFS, HBase, Cassandra, ...). You can use Java, Scala, or Python to implement algorithms on Spark.

Note: this post shows how to install from source. You can install the standalone build from the pre-built package. [See the guide here](https://blog.duyet.net/2017/05/cai-apache-spark-standalone-ban-pre.html).

Spark has many versions, compatible with Hadoop and with most of the databases Hadoop supports. You can go to Spark's Downloads page and download the matching version.

![](https://1.bp.blogspot.com/-Ruz5XvIPJZo/VS5s2ElpdQI/AAAAAAAACQ0/G7LCMJ0klNk/s1600/download-spark.png)

Below I walk through the steps you need to compile, install, and configure Spark from source.

## Install Java

To run Spark on Ubuntu, you need Java. If you do not have it, install it by running:

```bash
$ sudo apt-add-repository ppa:webupd8team/java
$ sudo apt-get update
$ sudo apt-get install oracle-java7-installer
```

Check that it installed:

```bash
$ java -version
```

You should see:

```
java version "1.7.0_76" Java(TM) SE Runtime Environment (build 1.7.0_76-b13) Java HotSpot(TM) 64-Bit Server VM (build 24.76-b04, mixed mode)
```

## Install Scala

Next, install Scala. You can read more about Scala on the [homepage](http://www.scala-lang.org/index.html).

Download Scala 2.11.6 here: [http://www.scala-lang.org/download/](http://www.scala-lang.org/download/)
Extract it and copy the files into `/usr/local/src/scala/`. If you are lazy, run these in order:

```
$ cd ~/Downloads
$ wget http://www.scala-lang.org/files/archive/scala-2.11.6.tgz
$ sudo tar xvf ./scala-2.11.6.tgz
$ sudo mkdir /usr/local/src/scala
$ sudo cp scala-2.11.6 /usr/local/src/scala/
```

Open `.bashrc` and add these two lines at the end:

```
export SCALA_HOME=/usr/local/src/scala/scala-2.11.6
export PATH=$SCALA_HOME/bin:$PATH
```

Reload `.bashrc` so the environment variables are picked up:

```
$ source .bashrc
```

Check that Scala installed:

```
$ scala -version
```

Something like this means it is ok:
`Scala code runner version 2.11.6 -- Copyright 2002-2013, LAMP/EPFL`

## Download and install Apache Spark

Go to [http://spark.apache.org/downloads.html](http://spark.apache.org/downloads.html) and download the latest Spark, or do it this way:

```
$ cd ~/Downloads
$ wget http://mirrors.viethosting.vn/apache/spark/spark-1.3.0/spark-1.3.0.tgz
$ tar xvf spark-1.3.0.tgz

```

## Compile Spark

The Spark source you just downloaded already includes SBT (Simple Build Tool). To compile Spark, run:

```
$ cd spark-1.3.0
$ sbt/sbt assembly
```

Have a bite, have a drink, and wait a few (or a few dozen) minutes for SBT to build.

## Try it

After the wait, you can use it. Let's test. This is a program that computes pi, included with Spark:

```
$ ./bin/run-example SparkPi 10
```

The result is 3.14634. Your system is ready to go.

## Using spark-submit

Once you have written a few small algorithms on Spark's API, it is time to run them on Spark. `spark-submit` is a script (`bin/spark-submit`) that submits your program to Spark and runs it. You can submit a jar if you wrote the app in Java, a path to a `.py` file if you wrote it in Python, and so on.

The default Spark directory contains many example files under `examples`, in Java, Scala, and Python.

Try it. Submit the algorithm that computes pi:

```
$ ./bin/spark-submit examples/src/main/python/pi.py
```

How to submit a `.jar`:

```
./bin/spark-submit \
  --class <main-class>
  --master <master-url> \
  --deploy-mode <deploy-mode> \
  --conf <key>=<value> \
  ... # other options
  <application-jar> \
  [application-arguments]
```

A few examples of using spark-submit:

```
# Chạy application trên máy đơn với 8 cores
./bin/spark-submit \
  --class org.apache.spark.examples.SparkPi \
  --master local[8] \
  /path/to/examples.jar \
  100

# Chạy Spark Standalone cluster ở chế độ deploy
./bin/spark-submit \
  --class org.apache.spark.examples.SparkPi \
  --master spark://207.184.161.138:7077 \
  --executor-memory 20G \
  --total-executor-cores 100 \
  /path/to/examples.jar \
  1000

# Chạy trên YARN cluster
export HADOOP_CONF_DIR=XXX
./bin/spark-submit \
  --class org.apache.spark.examples.SparkPi \
  --master yarn-cluster \  # can also be `yarn-client` for client mode
  --executor-memory 20G \
  --num-executors 50 \
  /path/to/examples.jar \
  1000

# Chạy application trên Spark ở chế độ Standalone
./bin/spark-submit \
  --master spark://207.184.161.138:7077 \
  examples/src/main/python/pi.py \
  1000 # tham số
```

## Using the Spark shell

You can use Spark through the Scala shell:

```
$ ./spark-shell
```

```
scala> val textFile = sc.textFile("README.md")
scala> textFile.count()
```

## Using Spark with the Hadoop filesystem (HDFS)

Above I showed how to build from source. The nice part of that approach is you can run Spark with any Hadoop version. Now, what if you want to use it together with HDFS? Do this:

Clean up:

```
$ sbt/sbt clean
```

You can change `SPARK_HADOOP_VERSION`. Here I use `2.0.0-cdh4.3.0`:

```
$ SPARK_HADOOP_VERSION=2.0.0-mr1-cdh4.3.0 sbt/sbt assembly
```

After the build succeeds, you can read and write data on cdh4.3.0 clusters:

```
$ ./spark-shell
```

```
scala> var file = sc.textFile("hdfs://IP:8020/path/to/textfile.txt")
scala> file.flatMap(line => line.split(",")).map(word => (word, 1)).reduceByKey(_+_)
scala> count.saveAsTextFile("hdfs://IP:8020/path/to/ouput")
```

## Close

How to configure Spark to run multi-node on YARN: [https://spark.apache.org/docs/1.2.0/running-on-yarn.html](https://spark.apache.org/docs/1.2.0/running-on-yarn.html)
Quick start: [http://spark.apache.org/docs/1.1.1/quick-start.html](http://spark.apache.org/docs/1.1.1/quick-start.html)
