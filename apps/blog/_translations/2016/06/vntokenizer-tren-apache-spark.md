---
title: Running vnTokenizer on Apache Spark
description: "vnTokenizer is a tool for Vietnamese word segmentation and part-of-speech tagging, by Le Hong Phuong. vnTokenizer is written in Java and can be used from the command line or as a library."
---

[vnTokenizer](http://mim.hus.vnu.edu.vn/phuonglh/softwares/vnTokenizer) is a tool for Vietnamese word segmentation and part-of-speech tagging, by [Le Hong Phuong](http://mim.hus.vnu.edu.vn/phuonglh/). vnTokenizer is written in Java and can be used from the command line or as a library.

vnTokenizer just shipped version 5.0 (named Vitk). It runs on Apache Spark, for people processing big data or a large amount of input.

## Setup

You need Ubuntu, with these already installed:

- Java Development Kit ([JDK](http://www.oracle.com/technetwork/java/javase/downloads/index.html)), version 7.0 or newer.
- [Apache Maven](http://maven.apache.org/) version 3.0 or newer.

Download a prebuilt [Apache Spark](https://spark.apache.org/). Unpack it and put it at `~/spark`.

```bash
cd ~ && wget http://d3kbcqa49mib13.cloudfront.net/spark-1.6.1-bin-hadoop2.6.tgz
tar xzvf spark-1.6.1-bin-hadoop2.6.tgz
mv spark-1.6.1-bin-hadoop2.6/ spark/
```

Clone the Vitk project and build it with Maven.

```bash
git clone https://github.com/phuonglh/vn.vitk.git
cd vn.vitk
mvn compile package
```

After a successful build, `vn.vitk-2.0.jar` is in the `target` directory.

## Segment words and tag parts of speech

Vitk can run as a stand-alone cluster or a real cluster. In cluster mode, each machine needs access to a shared directory that holds the data in Vitk's /dat folder.

Use Unix network file system (NFS) to mount /vi.vitk/dat and /export/dat.
In stand-alone mode, this is enough:

```bash
sudo mkdir -p /export/dat
sudo mount --bind ~/vn.vitk/dat /export/dat
```

Submit to Spark to segment words.

```bash
~/spark/bin/spark-submit --class=vn.vitk.Vitk ~/vn.vitk/target/vn.vitk-2.0.jar -i <input file> -o <output-file>
```

The argument list is documented [here](https://github.com/phuonglh/vn.vitk/blob/master/WS.md#arguments).

Source code: [https://github.com/phuonglh/vn.vitk](https://github.com/phuonglh/vn.vitk)
