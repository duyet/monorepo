---
title: "Big Data: Map-Reduce and Word Count"
description: "Map-Reduce is one answer. Google engineers invented Map-Reduce to process a volume of data so large it exceeds what a single high-end machine can handle."
---

Map-Reduce is one answer. Google engineers invented Map-Reduce to process a volume of data so large it exceeds what a single high-end machine can handle.

![Big Data Cloud Architecture](https://3.bp.blogspot.com/-i_xNRnGm_pY/Vl8HH5-TM0I/AAAAAAAAKKU/K1W4w2i2f5E/s320/big-data-cloud-e1383271750410-460x394.png)

Even a machine with a very strong spec like the one above still hits a limit. It cannot store more than 8TB of data. It cannot process more than 128GB at once (the size of RAM). It cannot run more than 18 program threads at once.

## Map-Reduce, a parallel processing approach

Google has a lot of data. By 2013 they had about 80 petabytes (~ 80,000 TB ~ 80,000,000 GB) in their databases. Forget processing. Just reading that data is already beyond one machine. That calls for a new way to query data that can handle this volume.
Map-Reduce deals with the problems above by:

- Splitting data into blocks and handing them to many machines for storage (integrity and availability).
- Moving the computation to where the data is. Moving compute to the data was a real breakthrough. Computer scientist [Jim Gray](<https://en.wikipedia.org/wiki/Jim_Gray_(computer_scientist)>) proposed it in [a paper](http://research.microsoft.com/pubs/70001/tr-2003-24.pdf) back in 2003.
- Offering a simple computation model and interface.

### Split data into blocks

Google engineers solved this with GFS. GFS is a distributed file system with the same kinds of features as a normal Linux file system: namespace, redundancy, and availability. As I covered in the post on Big Data approaches, HDFS is also a distributed file system.

This kind of distributed file system:

- Manages large files: from hundreds of GB up to TB
- Rarely updates the middle of a file (open the file, seek to the middle, update). Data is usually read, or appended at the end of the file.

## The MapReduce model and Word Count

Word count is the easiest problem to use as a picture of MapReduce (MR). It has these traits:

- The file to count is very large (too large to load into the main memory of one machine)
- Each <word, count> pair is too large for memory.

MapReduce has 3 operations:

- Map: scan the input file and write down each record
- Group by Key: sort and shuffle the data for each record produced by Map
- Reduce: aggregate, transform, or filter data from the previous step and write the result to a file.

![MapReduce Work Structure](https://3.bp.blogspot.com/-xzLph7BccQ8/Vl8DKXHQajI/AAAAAAAAKJ8/lY6P8XukwJU/s1600/MapReduce_Work_Structure.png)

As an algorithm, you can describe MR like this:

- Input: data as Key → Value
- The programmer writes 2 procedures:

- Map(k, v) → <k', v'>*
- Reduce(k', <v'>_) → <k', v''>_

Where:

- Map turns each key k it receives into pairs <k', v'>.
- Reduce takes key k' and the list of values v' and returns the pair <k', v''>.

In the figure above, Map returns the list <Bear, 1>, <Bear, 1>, and Reduce takes that result and returns <Bear, 2>.

### Scheduling and data flow

Once you have the wiring and the computation method, the next question is how it runs, when, and in what way. Map-Reduce has an interesting property: if you split the files into independent regions, Map procedures that do not depend on each other can run in parallel.

![Google MapReduce Schema](https://4.bp.blogspot.com/-xqgQyBlNepQ/Vl8EqnQ1mXI/AAAAAAAAKKI/Ll4HQoNGGOM/s1600/google_schema.gif)

One input file can be processed by many Map/Reduce tasks. Map-Reduce tries to give you a simple programming interface and hide the complicated work. That hidden work includes:

- Splitting data
- Scheduling Map/Reduce procedures on the machines
- Running Groupby
- Handling failure (for example, automatically restarting M/R procedures that were mid-run when a machine dies, and managing data when a machine dies)
- Managing communication between machines.

## Closing

The Map-Reduce model looks simple, but it is strong and can solve a lot of Big Data problems. You can read my earlier posts to get a better feel for Big Data and Spark.

References:

- [MapReduce Tutorial](https://hadoop.apache.org/docs/current/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html)
- [https://hadoop.apache.org](https://hadoop.apache.org/)
- [MapReduce: Simplified Data Processing on Large Clusters](http://research.google.com/archive/mapreduce.html)
