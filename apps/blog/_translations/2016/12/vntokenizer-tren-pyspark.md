---
title: vnTokenizer on PySpark
description: "I customize vn.vitk so it can run as a programming library, in Python, on PySpark and Jupyter Notebook."
---

vnTokenizer by Le Hong Phuong, this third version (**[vn.vitk](https://github.com/phuonglh/vn.vitk)**), is built on Apache Spark and can process large data. vn.vitk supports word segmentation, part-of-speech tagging, and dependency parsing.

**vn.vitk** is written in Java and used as a command line tool, so it is hard to customize and hard to use as a library:

```bash
./bin/spark-submit ~/vitk/target/vn.vitk-3.0.jar -m <master-url> -i <input-file> -o <output-file> -v
```

I am going to customize vn.vitk so it can run as a programming library, in Python, on PySpark and Jupyter Notebook.  
See the post on using Jupyter Notebook with Apache PySpark: [Run Apache Spark with Jupyter Notebook](https://blog.duyet.net/2016/09/chay-apache-spark-voi-jupiter-notebook.html#.WEz76RJ97_g)

PySpark uses **py4j** to call **Spark** libraries on **Scala/Java** directly. So we can import **vn.vitk functions from Python**.

**Note:**

1.  To customize the vn.vitk source, clone the project here: https://github.com/phuonglh/vn.vitk, and install Java and Maven first.
2.  You can use the **[vn.vitk-3.0.jar](https://github.com/duyet/pyspark-vn.vitk/blob/master/lib/vn.vitk-3.0.jar)** I already built, and skip the modifications below. Submit that jar into PySpark.

## 1. vn.vitk.tok.Tokenizer

With vn.vitk.tok.Tokenizer, the class only has a constructor that takes a String sparkMaster ([link](https://github.com/phuonglh/vn.vitk/blob/master/src/main/java/vn/vitk/tok/Tokenizer.java#L77)), the Spark Master address. I want to pass the Spark Context from PySpark in directly, so I add this to **[vn.vitk/src/main/java/vn/vitk/tok/Tokenizer.java](https://github.com/phuonglh/vn.vitk/blob/master/src/main/java/vn/vitk/tok/Tokenizer.java#L77)**

```java
public Tokenizer(JavaSparkContext _jsc, String lexiconFileName, String regexpFileName) {
    jsc = _jsc;
    lexicon = new Lexicon().load(lexiconFileName);
    if (verbose) {
        System.out.println("#(nodes of the lexicon) = " + lexicon.numNodes());
        List<String> lines = jsc.textFile(regexpFileName).collect();
        for (String line : lines) {
            line = line.trim();
            if (!line.startsWith("#")) {
                // ignore comment lines
                String[] s = line.split("\\s+");
                if (s.length == 2) {
                    patterns.put(s[0], Pattern.compile(s[1]));
                }
            }
        }
    }
}
```

The full file is here: [https://github.com/duyet/vn.vitk/.../java/vn/vitk/tok/Tokenizer.java](https://github.com/duyet/vn.vitk/blob/master/src/main/java/vn/vitk/tok/Tokenizer.java)

Rebuild the project with `mvn compile package`. After a successful build, `vn.vitk-3.0.jar` is in the `target` directory.

## Submit PySpark and code

Submit vn.vitk-3.0.jar with:

```bash
export PYSPARK_DRIVER_PYTHON=ipython
export PYSPARK_DRIVER_PYTHON_OPTS="notebook --NotebookApp.open_browser=False --NotebookApp.ip='*' --NotebookApp.port=8880"
export SPARK_HOME=~/spark-1.6.2-bin-hadoop2.6 # Path to home of Spark
pyspark --master local --jars=./lib/vn.vitk-3.0.jar --driver-class-path=./lib/vn.vitk-3.0.jar
```

More on the PySpark notebook in this post: [Run Apache Spark with Jupyter Notebook](https://blog.duyet.net/2016/09/chay-apache-spark-voi-jupiter-notebook.html#.WEz76RJ97_g)  
Open Jupyter Notebook in the browser and follow the sample in this notebook:

https://gist.github.com/duyet/e1f8122a015b300456ece1b4f92c69f1

Result:

https://gist.github.com/duyet/9252f98405738ac63d5d8fd034866dac

The full source, plus sample input and output, is here: [https://github.com/duyet/pyspark-vn.vitk](https://github.com/duyet/pyspark-vn.vitk)

## References

1.  [https://github.com/phuonglh/vn.vitk](https://github.com/phuonglh/vn.vitk)
2.  [https://github.com/duyet/pyspark-vn.vitk](https://github.com/duyet/pyspark-vn.vitk)
