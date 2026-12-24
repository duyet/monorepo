---
title: Running Apache Spark with Jupyter Notebook
description: "IPython Notebook is a handy tool for Python. You can debug a PySpark program line by line in IPython Notebook, and it saves a lot of time."
---

IPython Notebook is a handy tool for Python. You can debug a PySpark program line by line in IPython Notebook, and it saves a lot of time.

![](https://1.bp.blogspot.com/-IbzOyRw7mkM/V-Dm-cyXE9I/AAAAAAAAd-I/nGA92fFap4MM4uqKErB7g2H-t6T7CD1RQCLcB/s1600/Selection_006.png)

## 1. Install Spark

Go to the site ([https://spark.apache.org/downloads.html](https://spark.apache.org/downloads.html)) and download a Spark build that fits (I downloaded Apache Spark 1.6.2).

```bash
wget http://d3kbcqa49mib13.cloudfront.net/spark-1.6.2-bin-hadoop2.6.tgz
```

Unpack it and start Spark standalone (or a cluster).

```bash
tar -xzvf spark-1.6.2-bin-hadoop2.6.tgz
cd spark-1.6.2-bin-hadoop2.6
./sbin/start-all.sh
```

[![](https://1.bp.blogspot.com/-1NWXJdwzLWE/V-DfR4WnwsI/AAAAAAAAd9o/bdVrgZD73Kg-WQ8m2vPGipFaZuK7zxvYgCLcB/s1600/duyetdev%2540duyetdev%253A%2B%257E-spark-1.6.2-bin-hadoop2.6_001.png)](https://1.bp.blogspot.com/-1NWXJdwzLWE/V-DfR4WnwsI/AAAAAAAAd9o/bdVrgZD73Kg-WQ8m2vPGipFaZuK7zxvYgCLcB/s1600/duyetdev%2540duyetdev%253A%2B%257E-spark-1.6.2-bin-hadoop2.6_001.png)
Check that Spark started. Open: http://spark-master-ip:8080

[![](https://1.bp.blogspot.com/-8msgj2t9RLA/V-Dfx7XjMXI/AAAAAAAAd9s/umMiRMw-fgYYFw3Zx7cPwpOnVI2eGDdHACLcB/s1600/Spark%2BMaster%2Bat%2Bspark%253A--duyetdev%253A7077%2B-%2BGoogle%2BChrome_002.png)](https://1.bp.blogspot.com/-8msgj2t9RLA/V-Dfx7XjMXI/AAAAAAAAd9s/umMiRMw-fgYYFw3Zx7cPwpOnVI2eGDdHACLcB/s1600/Spark%2BMaster%2Bat%2Bspark%253A--duyetdev%253A7077%2B-%2BGoogle%2BChrome_002.png)

## 2. Install Jupyter Notebook

Install from the command line.

```bash
sudo apt-get install ipython-notebook
```

Configure IPython Notebook.

```bash
jupyter notebook --generate-config
```

Open `.jupyter/jupyter_notebook_config.py` and set these:

```bash
c.NotebookApp.ip = '*'
c.NotebookApp.port = 1603
c.NotebookApp.open_browser = False
```

You can change the port. If it is taken, Notebook switches to another port on its own.

[![](https://3.bp.blogspot.com/-b0G6CE9ED4U/V-DhO5Y6MfI/AAAAAAAAd90/ien68QnA5jsMwwZ7owHKgMs4GpB9t-I3wCLcB/s1600/duyetdev%2540duyetdev%253A%2B%257E-spark-1.6.2-bin-hadoop2.6_003.png)](https://3.bp.blogspot.com/-b0G6CE9ED4U/V-DhO5Y6MfI/AAAAAAAAd90/ien68QnA5jsMwwZ7owHKgMs4GpB9t-I3wCLcB/s1600/duyetdev%2540duyetdev%253A%2B%257E-spark-1.6.2-bin-hadoop2.6_003.png)

## 3. RUN

Run this:

```bash
PYSPARK_DRIVER_PYTHON=ipython PYSPARK_DRIVER_PYTHON_OPTS='notebook' pyspark \
 --master local --conf spark.executor.memory=3g \
 --conf spark.executor.cores=2 --conf spark.driver.memory=3g \
 --conf spark.executor.instances=9 \
 --conf spark.kryoserializer.buffer.max=256m
```

[![](https://2.bp.blogspot.com/-s4p2Ew5LjI8/V-Dh92C3axI/AAAAAAAAd98/oUmUpv4w9UUwPdnjdNLFIlcCNDOT-VBPgCLcB/s1600/duyetdev%2540duyetdev%253A%2B%257E-spark-1.6.2-bin-hadoop2.6_004.png)](https://2.bp.blogspot.com/-s4p2Ew5LjI8/V-Dh92C3axI/AAAAAAAAd98/oUmUpv4w9UUwPdnjdNLFIlcCNDOT-VBPgCLcB/s1600/duyetdev%2540duyetdev%253A%2B%257E-spark-1.6.2-bin-hadoop2.6_004.png)

Tune the flags to match the machine. Open IPython Notebook at: `http://notebook-ip:1603`

[![](https://2.bp.blogspot.com/--_gZr8Eizx8/V-DmB-nFxWI/AAAAAAAAd-E/9wdevAO6Bl8yIX4YA7RNYPnw5DftnKYSACLcB/s1600/%2528Busy%2529%2Bspark-hello%2B-%2BGoogle%2BChrome_005.png)](https://2.bp.blogspot.com/--_gZr8Eizx8/V-DmB-nFxWI/AAAAAAAAd-E/9wdevAO6Bl8yIX4YA7RNYPnw5DftnKYSACLcB/s1600/%2528Busy%2529%2Bspark-hello%2B-%2BGoogle%2BChrome_005.png)
