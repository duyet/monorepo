---
title: "PySpark: missing Python libraries on the worker"
description: "Apache Spark runs on a cluster. With Java that is simple. With Python, the Python package has to be installed on every worker node, or you hit a missing-library error."
---

Apache Spark runs on a cluster. With Java that is simple. With Python, the Python package has to be installed on every worker node. If it is not, you hit a missing-library error.

```
import hi
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ImportError: No module named hi
```

Spark can ship libraries to every machine in the cluster, the same idea as `addJars` for Spark Java or Scala.

1. Zip the whole dist-packages tree, with the libraries you need, into `py-package.zip`
2. Submit with Spark and add `--py-files <path/to/zip>`

```
./bin/spark-submit app.py --py-files=py-package.zip
```

Spark loads the libraries in the zip onto each child node. Easier than installing on every machine.

You can also use [sc.addPyFile](https://spark.apache.org/docs/latest/api/python/pyspark.html?highlight=addpyfile#pyspark.SparkContext.addPyFile).

Spark also supports libraries as `.py` and `.egg` files. Libraries that use `setuptools` can be packed into an `.egg` with:

```
python setup.py bdist_egg
```
