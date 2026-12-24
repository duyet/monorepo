---
title: Why Run Apache Spark on Kubernetes
description: "Spark is already famous in data engineering and big data. Kubernetes is just as common now, as a system for deploying and scaling applications. This post covers some benefits of running Apache Spark on Kubernetes."
---

Apache Spark is already famous in data engineering and big data. Kubernetes is just as common now, as a system for deploying and scaling applications. This post covers some benefits of [running Apache Spark on Kubernetes](https://blog.duyet.net/2020/05/spark-on-k8s.html).

A few reasons to run Apache Spark on Kubernetes.

- [Native option](#native-option)
- [Use the power of containers](#use-the-power-of-containers)
- [Monitoring and logging](#monitoring-and-logging)
- [Namespace / Resource quotas](#namespace--resource-quotas)
- [Node selectors, Service Account](#node-selectors-service-account)

## Native option

Kubernetes has been a native option for the Spark resource manager since version 2.3 (instead of Hadoop YARN or Apache Mesos, as before). The Apache Spark docs have a full guide for running Spark on Kubernetes: https://spark.apache.org/docs/latest/running-on-kubernetes.html

![spark-submit can be directly used to submit a Spark application to a Kubernetes cluster](/media/2020/why-spark-k8s/k8s-cluster-mode.png)

Spark creates a Spark driver as a [Kubernetes pod](https://kubernetes.io/docs/concepts/workloads/pods/pod/).

- That driver creates the executors. Each executor is also a Kubernetes pod. It connects those pods, then runs the application code.
- When the application completes, the executor pods are terminated. The driver pod moves to `completed` and keeps logs until it is garbage collected or cleaned up by hand.

## Use the power of containers

Running Spark on Kubernetes as pod containers gives you a lot of what containers are good at:

- Package the Spark application, its packages, and its dependencies into one container, so you avoid library version conflicts with Hadoop or other apps
- Version control through image tags
- You can even run several Spark versions on the same cluster without trouble. For example, Spark 2.3 and Spark 3.0, with no conflict

## Monitoring and logging

Use Kubernetes monitoring and logging. Kubernetes is strong at monitoring pods, services, and nodes. You can ship logs or metrics to another system such as Graylog, [Elasticsearch](https://kubernetes.io/docs/tasks/debug-application-cluster/logging-elasticsearch-kibana/), [Stackdriver](https://kubernetes.io/docs/tasks/debug-application-cluster/logging-stackdriver/), [Prometheus](https://prometheus.io/), Statd, and so on, by adding a logging-agent pod or a sidecar container that exports them.

![Monitoring and logging](/media/2020/why-spark-k8s/logging-with-streaming-sidecar.png)

More reading:

- [Logging Using Elasticsearch and Kibana](https://kubernetes.io/docs/tasks/debug-application-cluster/logging-elasticsearch-kibana/)
- [Logging Using Stackdriver](https://kubernetes.io/docs/tasks/debug-application-cluster/logging-stackdriver/)
- [Monitor Node Health](https://kubernetes.io/docs/tasks/debug-application-cluster/monitor-node-health/)
- [Tools for Monitoring Resources](https://kubernetes.io/docs/tasks/debug-application-cluster/resource-usage-monitoring/)
- [Setting up, Managing & Monitoring Spark on Kubernetes](https://www.datamechanics.co/blog-post/setting-up-managing-monitoring-spark-on-kubernetes)

## Namespace / Resource quotas

Managing resources is easy. Split limits across teams with Kubernetes [namespaces](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/) and [resource quotas](https://kubernetes.io/docs/concepts/policy/resource-quotas/).

```yaml
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: mem-cpu
  namespace: cluster-spark-staging
spec:
  hard:
    requests.cpu: 500
    limits.cpu: 800
    requests.memory: "100Gi"
    limits.memory: "300Gi"
    pods: 500000

---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: mem-cpu
  namespace: cluster-spark-production
spec:
  hard:
    requests.cpu: 2000
    limits.cpu: 3000
    requests.memory: "800Gi"
    limits.memory: "1500Gi"
    pods: 500000

---
apiVersion: sparkoperator.k8s.io/v1beta2
kind: SparkApplication
metadata:
  name: spark-log-processing
  namespace: cluster-spark-production  # <-----
spec:
  type: Scala
  mode: cluster
  ...
```

## Node selectors, Service Account

Use Kubernetes [node selectors](https://kubernetes.io/docs/concepts/configuration/assign-pod-node/#nodeselector) to control which machine types a Spark app runs on, based on what the app is for.

A Kubernetes [service account](https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/) manages permission through [Role and ClusterRole](https://kubernetes.io/docs/reference/access-authn-authz/rbac/#role-and-clusterrole), so you can decide which team can use which cluster.

```yaml
apiVersion: sparkoperator.k8s.io/v1beta2
kind: SparkApplication
metadata:
  name: spark-log-processing
  namespace: data-production
spec:
  type: Scala
  mode: cluster
  image: gcr.io/spark/spark:v3.0.0
  mainClass: org.duyet.spark.transformation.LogProcessing
  mainApplicationFile: s3://duyet/spark/etl/jars/spark-log-processing_2.12-3.0.0.jar

  nodeSelector:
    disktype: ssd
    clusterTeam: team-duyet

  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: kubernetes.io/e2e-az-name
                operator: In
                values:
                  - e2e-az1
                  - e2e-az2
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 1
          preference:
            matchExpressions:
              - key: cluster-label
                operator: In
                values:
                  - cluster-realtime
                  - cluster-production
```

## Conclusion

Kubernetes has a lot going for it, but the Kubernetes scheduler support for Spark still needs work. It is still new, compared with the years of development behind YARN and Mesos.

Ways to run a Spark app on Kubernetes, such as `spark-submit` or the Spark Operator, are in [this post](https://blog.duyet.net/2020/05/spark-on-k8s.html). AWS's notes on optimizing Spark on Kubernetes are [here](https://aws.amazon.com/blogs/containers/optimizing-spark-performance-on-kubernetes/).
