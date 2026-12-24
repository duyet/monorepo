---
title: Spark on Kubernetes at Fossil
description: "How the Fossil Data Platform moved Apache Spark from AWS EMR to Kubernetes. The setup uses Spark Operator, Spark Submit Worker, and a Spark Jobs UI, plus why we migrated, the microservices layout, the GitOps workflow, and performance tuning on a production Kubernetes cluster."
---

At [Fossil](https://sites.google.com/fossil.com/fossil-vietnam/home),
hundreds of millions of log records are collected every day,
processed, and stored in data warehouses by the **Fossil Data Platform**.
The Data Platform is an event-driven system designed on the Lambda Architecture,
with a near-realtime layer and a batch layer. The near-realtime layer takes data from
the moment it enters the system until it shows up at the other end in at most 15 minutes.
The batch layer recomputes the data once more, at the end of each day, so the data
is correct and stored efficiently for the long term.

The system runs on a Kubernetes cluster and has many parts.
A few of them: _API ingestion_, [_CDC_](https://debezium.io),
[_Kafka Connector_](https://docs.confluent.io/platform/current/connect/index.html),
and the _parsers_ and _transformers_ that process raw data.
[**Apache Airflow**](https://airflow.apache.org/) and [**Apache Spark**](https://spark.apache.org/)
also run on [**Kubernetes**](https://kubernetes.io), managed by
[Kubernetes Operators](https://kubernetes.io/docs/concepts/extend-kubernetes/operator/).

Apache Spark was the choice for the batch layer because it can process
a large amount of data at once. In the first design, the data team ran
Apache Spark on **AWS EMR** because it was already there and fast to stand up.
Over time, AWS EMR showed some limits in production.

In this post I will talk about why and how the
data team moved Spark from AWS EMR to Kubernetes.

<div class="toc">
  <p>In this post:</p>
  <ul>
    <li><a href="#1-apache-spark-on-aws-emr">1. Apache Spark on AWS EMR</a></li>
    <li><a href="#2-spark-on-kubernetes---livy">2. Spark on Kubernetes - Livy</a></li>
    <li>
      <a href="#3-spark-on-kubernetes---apache-spark-operator">3. Spark on Kubernetes - Apache Spark Operator</a>
      <ul>
        <li><a href="#31-spark-operator">3.1. Spark Operator</a></li>
        <li><a href="#32-spark-submit-worker">3.2. Spark Submit Worker</a></li>
        <li><a href="#33-spark-jobs-ui">3.3. Spark Jobs UI</a></li>
        <li><a href="#34-spark-history-server">3.4. Spark History Server</a></li>
      </ul>
    </li>
    <li><a href="#4-performance-tuning-on-kubernetes">4. Performance Tuning on Kubernetes</a></li>
    <li><a href="#5-wrap-up">5. Wrap-up</a></li>
    <li><a href="#6-references">6. References</a></li>
  </ul>
</div>

# 1. Apache Spark on AWS EMR

In data engineering, [**Apache Spark**](https://spark.apache.org/) is not exotic anymore.
Spark is open source, built to run in-memory and massively parallel.
It is used widely in big data, from data analytics to machine learning.
Spark can run in standalone mode, and on Mesos, YARN, and Kubernetes.

In the first design, the Fossil Data Platform team ran Apache Spark
jobs together with Apache Hive on AWS EMR. That was simple.
Standing up an AWS EMR cluster is easy and fast.
After a while, the team saw a few weaknesses:

- At the time AWS had not shipped _EMR Serverless_ or _EMR on EKS_. Scaling out an EC2 node took time because it had to bootstrap (install and start) a pile of required services.
- Each node spends some resources just to run those services (Spark, Livy, Zeppelin, Hive, HDFS, monitoring, and so on).
- The cost of managing the EMR cluster.
- HA on EMR forces you to run 3 master nodes in parallel. If one master dies, another takes over, but normally 2 backup nodes sit there doing nothing.
- ...

The rest of the Data Platform was designed as microservices
and an _event-driven architecture_, with many parts on Kubernetes.
The team started thinking about deploying Spark jobs on Kubernetes instead of EMR. A few advantages:

- Lower cost, including the time spent waiting on complicated provisioning and bootstrapping. Cost is billed per second. It also drops the EMR cluster management fee, about **$700-$800** a month (not counting EC2).
- Apache Spark on YARN also has a maintenance cost that is not small.
- You save money by not keeping 3 HA master nodes up at once.
- You cannot run several Spark versions. Say you are on Spark 2.4.x and you need to upgrade some applications to Spark 3.x for a new feature. You have to upgrade the old applications, or install a new EMR cluster. Spark on Kubernetes runs drivers and executors as Kubernetes pods. Each pod is one container, so workloads are easy to isolate. You also inherit Kubernetes features such as:
  - [Request/Limit](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/): tune or cap resources (memory, CPU) and the number of pods for each Spark application.
  - [Namespace](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/): a Kubernetes namespace can also scope permissions for teams and environments, with a fixed amount of resources (for example namespaces `data-prod`, `data-stag`, `data-dev`, and so on).
  - You can use the [Kubernetes Autoscaler](https://github.com/kubernetes/autoscaler), including scale-to-zero.
  - [Node selector and affinity](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/): pick the node type for the job. Some jobs need a lot of memory, while another set of jobs needs a lot of CPU.

# 2. Spark on Kubernetes - Livy

Since 2.3.x, Spark can run on a cluster managed by Kubernetes. You can submit any Spark application directly with `spark-submit` on the command line. Change `--master` to the Kubernetes address `k8s://<api_server_host>:<k8s-apiserver-port>`.

To run Spark Pi in cluster mode:

```bash
$ bin/spark-submit \
   --master k8s://https://<k8s-apiserver-host>:<k8s-apiserver-port> \
   --deploy-mode cluster \
   --name spark-pi \
   --class org.apache.spark.examples.SparkPi \
   --conf spark.executor.instances=5 \
   --conf spark.kubernetes.container.image=<spark-image> \
   local:///path/to/examples.jar
```

Note: `k8s://https://` is not a typo.

To submit a batch of jobs every day, the team used **[Apache Livy](https://livy.incubator.apache.org/)** on Kubernetes, with this layout:

![](/media/2022/03/spark-k8s-1.png)

The team used Livy, a service that talks to a Spark cluster over a RESTful API. Livy had already been used on EMR. On Kubernetes you deploy Livy with Helm. See how to install Livy. There are many ways to trigger Livy. The team used Airflow as the scheduler. There are several kinds of DAGs, depending on the job. A DAG triggers Livy, watches that job's status over the API, and retries or alerts when needed. The DAG also validates the output data of each job.

There were limits. Airflow Scheduler adds delay, and Livy gets stuck easily. If a job runs for a long time and Livy restarts, that job is affected too. The team decided to upgrade.

# 3. Spark on Kubernetes - Apache Spark Operator

After looking at what Google's Spark Operator could do, the team moved to version 2.0 of the architecture. The pieces look like this:

![](/media/2022/03/spark-k8s-2-operator.png)

In that architecture, a data engineer:

- (1) generates **Spark Jobs Artifacts** and commits or pushes them to a Git repo. A Spark Jobs Artifact looks like the example below. Think of it as a spec the Spark Operator uses to submit and manage jobs in its namespace. The Spark Operator has 2 CRDs for this: `SparkApplication` and `ScheduledSparkApplication`.
- (2) **Spark Submit Worker** is a pod on Kubernetes. It reads and syncs what is on Git and applies it to Kubernetes through the Kubernetes API (same idea as `kubectl apply -f`).
- (3) **Spark Operator**, like any other operator, watches the CRDs submitted to the cluster, specifies them, runs them, and updates the status of each Spark application. From one `SparkApplication`, the Spark Operator starts a driver pod. The driver pod asks Kubernetes for more executor pods, until the Spark job finishes and those pods terminate. Logs are kept in an S3 bucket.
- (4) **Spark History Server** renders logs from the S3 bucket, so engineers can trace old finished jobs more easily.
- (5) **Spark Jobs UI** is a web UI for every Spark job on Git. It checks each job's status on the cluster, plus monitoring, data validation, and backfill.

Here is what the main pieces do.

## 3.1. Spark Operator

Spark Operator is a Kubernetes operator designed for Spark. The point is to define and run Spark applications as easily as other workloads on Kubernetes, by using and managing a Kubernetes custom resource (CRD) to specify, run, and update the status of Spark applications.

More in the [Design](https://github.com/GoogleCloudPlatform/spark-on-k8s-operator/blob/master/docs/design.md), [API Specification](https://github.com/GoogleCloudPlatform/spark-on-k8s-operator/blob/master/docs/user-guide.md), and [User Guide](https://github.com/GoogleCloudPlatform/spark-on-k8s-operator/blob/master/docs/user-guide.md) on GitHub.

To install Spark Operator in the `spark-jobs` namespace with the Helm chart, I turn on the `webhook` feature here. Depending on how you manage the cluster you might install it through FluxCD or ArgoCD. I use the `helm` CLI here, just to illustrate:

```bash
helm repo add spark-operator https://googlecloudplatform.github.io/spark-on-k8s-operator
helm install spark-operator \
   spark-operator/spark-operator \
   --namespace spark-jobs \
   --set sparkJobNamespace=spark-jobs \
   --set webhook.enable=true
```

## 3.2. Spark Submit Worker

A `SparkApplication` is basically a CRD resource. You can apply it to the cluster with `kubectl`, like this:

```yaml
# spark-pi.yaml
---
apiVersion: 'sparkoperator.k8s.io/v1beta2'
kind: SparkApplication
metadata:
  name: pyspark-pi
  namespace: spark-jobs
spec:
  type: Python
  pythonVersion: '3'
  mode: cluster
  image: 'gcr.io/spark-operator/spark-py:v3.1.1'
  imagePullPolicy: Always
  mainApplicationFile: local:///opt/spark/examples/src/main/python/pi.py
  sparkVersion: '3.1.1'
  restartPolicy:
    type: OnFailure
    onFailureRetries: 3
    onFailureRetryInterval: 10
    onSubmissionFailureRetries: 5
    onSubmissionFailureRetryInterval: 20
  driver:
    cores: 1
    coreLimit: '1200m'
    memory: '512m'
    labels:
      version: 3.1.1
    serviceAccount: spark
  executor:
    cores: 1
    instances: 1
    memory: '512m'
    labels:
      version: 3.1.1
```

To submit this SparkPi to Kubernetes:

```bash
kubectl apply -f spark-pi.yaml
kubectl get sparkapp
```

To automate it, **Spark Submit Worker** is a CronJob pod that syncs with the Git repo on a schedule (~5 minutes) and applies every Spark app YAML, and every change, onto the cluster. Spark Submit manages 2 kinds of artifacts, `SparkApplication` and `ScheduledSparkApplication`, as mentioned above.

Keeping Spark applications as YAML specs also gives you some **GitOps** benefits: every change is Git-versioned, permissions live on Git, changes get reviewed, approved or rejected, and rollback is a git revert.

## 3.3. Spark Jobs UI

Spark Jobs UI, or Spark Jobs Dashboard, is a web UI for Spark jobs and the artifacts engineers generate or customize. The dashboard is written in TypeScript and Next.js. The basic features:

- List every Spark Jobs artifact
- View the contents of each Spark Application YAML file
- See status for each Scheduled Spark Application, such as `scheduleStatus`, `lastRun`, `nextRun`, and so on
- Quickly check output data (basic data validation) for each job on that job's interval. For a daily job, the UI checks each day whether that day's data is valid.
- Basic stats: jobs running, jobs pending, failed jobs, resources (CPU/memory) in use, and so on
- Backfill: trigger a rerun for one or many jobs, for one day or many days

A few screenshots, so this is concrete:

![Fossil Spark UI](/media/2022/03/spark-k8s-3.png)

![Data Validation](/media/2022/03/spark-k8s-4.png)

![Backfill: trigger a rerun of jobs for one or several specific days in the past](/media/2022/03/spark-k8s-5.png)

![You can override some config at backfill time, such as resources, executor count, Spark version, and so on](/media/2022/03/spark-k8s-6.png)

## 3.4. Spark History Server

Spark History Server is Spark's built-in web UI, used to monitor status and resource use for a Spark app. We stood it up to read logs of jobs that already finished, stored on an S3 bucket. Each `SparkApplication` is configured to push Spark events to S3:

```yaml
spec:
  sparkConf:
    'spark.eventLog.enabled': 'true'
    'spark.eventLog.dir': 's3a://fossil-spark/logs/'
```

Spark History Server can also be installed with [this Helm chart](https://artifacthub.io/packages/helm/spot/spark-history-server). Point `logDirectory` at the S3 bucket path Spark wrote to.

```bash
helm repo add stable https://kubernetes-charts.storage.googleapis.com
helm install stable/spark-history-server \
--namespace spark-jobs \
--set enableS3=true \
--set logDirectory=s3a://fossil-spark/logs/
```

![Untitled](/media/2022/03/spark-k8s-7.png)

# 4. Performance Tuning on Kubernetes

A lot of tuning happened because Spark on Kubernetes plus AWS is a bit different from Spark on YARN.
A few you can read more about in
[Spark on Kubernetes Performance Tuning](/2021/04/spark-kubernetes-performance-tuning.html), or find easily on Google:

- Using Volcano Scheduler for Gang schedule
- Using Kryo serialization
- Ignoring Data Locality because of S3 data source.
- I/O for S3
- Tuning Java
- Enabled Dynamic Allocation and Dynamic Allocation Shuffle File Tracking
- Using Kubernetes Node Spot instance for the executors.

# 5. Wrap-up

That is the picture of how the Data Platform team at Fossil runs Apache Spark on Kubernetes.

## The main points

**Why move from AWS EMR to Kubernetes:**
- ⚡ Less time on bootstrap and provisioning
- 💰 A real cost cut (~$700-800/month, not counting EC2)
- 🔄 Several Spark versions on the same cluster
- 📊 Use the Kubernetes Autoscaler, including scale-to-zero
- 🎯 Flexibility to pick node types (CPU-heavy, memory-heavy)
- 🔧 Avoid the overhead of services on EMR that you do not need

**Spark on Kubernetes architecture v2.0:**
1. **Spark Operator** manages the lifecycle of Spark applications through CRDs
2. **Spark Submit Worker** is the GitOps workflow that syncs and deploys Spark jobs
3. **Spark Jobs UI** is the dashboard for managing, monitoring, and backfilling jobs
4. **Spark History Server** looks up logs and metrics of finished jobs

**What GitOps gives you:**
- ✅ Version control for every Spark job specification
- ✅ Code review and an approval process
- ✅ Easy rollback when something breaks
- ✅ A full audit trail for every change

**Performance tuning highlights:**
- Volcano Scheduler for gang scheduling
- Kryo serialization to make data transfer cheaper
- Dynamic allocation with shuffle file tracking
- Spot instances for executors, to cut cost
- JVM and S3 I/O tuning

**Practices that worked:**
- Use the `SparkApplication` and `ScheduledSparkApplication` CRDs
- Treat Spark jobs as code, with Git versioning
- Watch jobs through several channels (UI, History Server, Kubernetes events)
- Put data validation in the DAGs
- Automated backfill, so the data stays consistent

There are a lot of details, technical problems, install steps, and tuning tricks I cannot cover here, so this post stays at the level of an overview. I will try to go into those problems in other posts later, if I can.

**See also:**
- [Spark on Kubernetes Performance Tuning](/2021/04/spark-kubernetes-performance-tuning.html) for the performance work in more detail

<div class="noti">
  This post is also published on the
  <a href="https://fossil-engineering.github.io/blog/spark-on-kubernetes-at-fossil">Fossil Engineering Blog</a>.
</div>
<div class="noti">
  Fossil Cloud Data is hiring (Sr) Data Engineers.
  <a href="https://sites.google.com/fossil.com/fossil-vietnam/careers/jobs" target="_blank">See the JD here</a>
  or send your CV to <strong>lvduyet (at) fossil.com</strong> if you want to talk.
</div>

# 6. References

- https://kubernetes.io
- https://spark.apache.org
- https://airflow.apache.org
- https://livy.incubator.apache.org
- https://github.com/GoogleCloudPlatform/spark-on-k8s-operator
- https://kubernetes.io/docs/concepts/extend-kubernetes/operator
