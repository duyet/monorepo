---
title: Airflow Notes
description: "Notes, tips, and tricks from my time using Apache Airflow."
---

Notes, tips, and tricks from my time using Apache Airflow.

> **Note (2025)**: This post was written for Airflow 1.x. Some APIs and best practices have changed in Airflow 2.x, but the basic ideas still apply.

- Write functions (tasks) so the same inputs always produce the same outputs (stateless).
  - Avoid global variables, random values, and hardware timers.
- A few features worth knowing
  - `depends_on_past` when you write DAGs, so every earlier task instance succeeded.
  - `LatestOnlyOperator` to skip later steps when some tasks are late.
  - `BranchPythonOperator` to branch the workflow on a condition you define.
- Use `airflow test <dag-id> <task-id> ...` to test a task instance locally while you code.
- [Use Docker Compose](https://blog.duyet.net/2019/08/airflow-docker-compose.html) to set up a local environment. It is easier.
- To test a DAG with the scheduler, set `schedule_interval=@once`, run it, and to run it again just clear the DagRuns in the UI or with `airflow clear`.
- Once a DAG has run, Airflow stores task instances in the DB. If you change `start_date` or the interval, the scheduler can break. Rename `dag_id` if you want to change `start_date` or the interval.
- Use bitshift operators instead of `set_upstream()` and `set_downstream()`. The code is easier to read, for example

  ```python
  op1 >> op2
  # tương đương: op1.set_downstream(op2)

  op1 >> op2 >> op3 << op4
  # tương đương:
  #    op1.set_downstream(op2)
  #    op2.set_downstream(op3)
  #    op3.set_upstream(op4)

  op1 >> [op2, op3] >> op4
  # tương đương
  #    op1 >> op2
  #    op1 >> op3
  #    op2 >> op4
  #    op3 >> op4
  # hoặc tương đương
  #    op1.set_downstream([op2, op3])
  #    op2.set_downstream(op4)
  #    op3.set_downstream(op4)
  ```

- Use `Variables` to store DAG params (`Admin` -> `Variables`)
  ```python
  from airflow.models import Variable
  foo = Variable.get("foo")
  bar = Variable.get("bar", deserialize_json=True)
  baz = Variable.get("baz", default_var=None)
  ```
  or use a variable in a Jinja template:
  ```bash
  echo {{ var.value.<variable_name> }}
  ```
- [Use Slack for failure alerts](https://blog.duyet.net/2019/08/slack-alerts-in-airflow.html)
- Use **default arguments** so you do not repeat the same params

  ```python
  default_args = {
      'owner': 'airflow',
      'depends_on_past': False,
      'params': { 'foo': 'baz' }
  }

  with DAG(dag_id='airflow', default_args=default_args):
      op1 = BigQueryOperator(task_id='query_1', sql='SELECT 1')
      op2 = BigQueryOperator(task_id='query_2', sql='SELECT 2')
      op1 >> op2
  ```

- Store passwords and tokens in `Connections`
  ```python
  from airflow.hooks.base_hook import BaseHook
  aws_token = BaseHook.get_connection('aws_token').password
  ```
- You can generate DAGs automatically, for example

  ```python
  def create_dag(id):
      dag = DAG(f'dag_job_{id}', default_args)
      op1 = BigQueryOperator(task_id='query_1', sql='SELECT 1', dag=dag)
      ...
      return dag

  for i in range(100):
      globals()[f'dag_job_{id}'] = create_dag(id)
  ```
