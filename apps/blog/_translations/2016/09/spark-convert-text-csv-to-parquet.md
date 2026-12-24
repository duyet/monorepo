---
title: "Spark: Convert Text (CSV) to Parquet to speed up Spark SQL and HDFS"
description: "Storing data in a columnar format like Apache Parquet speeds up reads on Spark by a lot. It can compute and pull only the slice it needs (a few columns of a CSV) without touching the rest of the row. Parquet also supports flexible compression, so it saves a lot of HDFS space."
---

Storing data in a **columnar** format like **Apache Parquet** [1] (**[https://parquet.apache.org](https://parquet.apache.org/)**) speeds up reads on Spark by a lot. It can compute and pull only the slice it needs (a few columns of a CSV) without touching the rest of the row. Parquet also supports flexible compression, so it saves a lot of HDFS space.

[![](https://2.bp.blogspot.com/-e_wBjtB6Fl0/V-ID3ys6F9I/AAAAAAAAd_k/jRxF8H344KM_ywgsxVfQAPy3GDXAd1_fQCK4B/s1600/parquet-logo.png)](http://saveto.co/O9kwvB)

If you keep text data on HDFS and use Spark SQL to process it, one optimization worth trying is **converting that text to Parquet**. Reads get faster and memory use gets better.

According to an **IBM** post [2], converting to Parquet speeds reads up by **30 times** (or more) depending on the case, and memory use drops by as much as **75%**!

## Let’s convert to Parquet!

Spark SQL can read and write Parquet files, and it keeps the metadata. A Parquet schema lets data files be "self-explanatory" to the Spark SQL applications.

The program below uses databricks.csv to read a flat file, then writes it back as Parquet with the schema.

The snippet above automatically converts every file under hadoopdsPath+"/catalog_page/\* and writes Parquet into `/user/spark/data/parquet/`. By default Spark uses `gzip`. You can use the compression codecs `uncompressed`, `snappy`, or `lzo`.

## How long does 1TB take?

**50 minutes**, about **20GB/minute on a 6-datanode Spark 1.5.1** cluster. Total memory used is 500GB. The Parquet files on HDFS look like this:

```
hdfs:///user/spark/data/parquet1000g/catalog_page/_SUCCESS
hdfs:///user/spark/data/parquet1000g/catalog_page/_common_metadata
hdfs:///user/spark/data/parquet1000g/catalog_page/_metadata
hdfs:///user/spark/data/parquet1000g/catalog_page/part-r-00000-a9341639-a804-45bd-b594-8e58220190f4.gz.parquet
hdfs:///user/spark/data/parquet1000g/catalog_page/part-r-00001-a9341639-a804-45bd-b594-8e58220190f4.gz.parquet
```

Space saved:

```bash
$ hadoop fs -du -h -s /user/spark/data/text1000g897.9 G  /user/spark/data/text1000g
$ hadoop fs -du -h -s /user/spark/data/parquet1000g231.4 G  /user/spark/data/parquet1000g
```

From **897.9GB** of text, Parquet leaves **231.4GB**. About 75% saved.

## References

- [1] Apache Parquet - [https://parquet.apache.org/](https://parquet.apache.org/)
- [2] [How-to: Convert Text to Parquet in Spark to Boost Performance](https://developer.ibm.com/hadoop/2015/12/03/parquet-for-spark-sql/)
- [3] [Performance impact of accessing TIMESTAMP fields from Big SQL with Parquet MR files](https://developer.ibm.com/hadoop/2016/08/11/performance-impact-of-accessing-timestamp-fields-from-big-sql-with-parquet-mr-files/)
