---
title: Airflow 2.0 - Taskflow API
description: "Airflow 2.0 focuses on simpler, clearer DAG code and on how tasks pass data to each other. The Taskflow API is shorter than the old style, especially for pipelines built on PythonOperator."
---

Airflow 2.0 focuses on simpler, clearer DAG code and on how tasks pass data to each other. The Taskflow API lets you write that more cleanly than the old style, especially for pipelines built on PythonOperator.

Here is the new Taskflow API style in Airflow 2.0:

```python
import urllib.request, json

from airflow.decorators import dag, task
from airflow.utils.dates import days_ago

default_args = { 'owner': 'me@duyet.net' }

@dag(default_args=default_args, schedule_interval=None, start_date=days_ago(2))
def taskflow_api_etl():
  """
  ### TaskFlow API ETL Documentation
  This is document for this DAG
  """
  data_source_url = 'https://data.duyet.net/_/orders/123.json'

  @task
  def extract():
    """
    #### Extract task
    This is document for this task - extract().
    A simple Extract task to get data ready for the rest of the data
    pipeline. In this case, getting data from remote data source url.
    """
    src = urllib.request.urlopen(data_source_url)
    data = json.loads(src.read().decode())

    return data

  @task(multiple_outputs=True)
  def transform(data: dict):
    """
    ### Transform task
    """
    total_order_value = 0
    order_keys = data.keys()

    for value in data.values():
      total_order_value += value

    return {
      "total_order_value": total_order_value,
      "order_keys": order_keys
    }

  @task()
  def load(total_order_value: float, order_keys: list):
    print("Total order value is: %.2f" % total_order_value)
    print("List of order keys: %s" % order_keys)

  order_data = extract()
  order_summary = transform(order_data)
  load(order_summary["total_order_value"], order_summary["order_keys"])

dag = taskflow_api_etl()
```

## 1. DAG

The new style uses the Taskflow API Python decorators: `@dag` and `@task`.

In the example above, `@dag` sits on the Python function `taskflow_api_etl`. That name is the **DAG ID**.
The description in the docstring shows up on the Airflow webserver.

```python
@dag(default_args=default_args, schedule_interval=None, start_date=days_ago(2))
def taskflow_api_etl():
  """
  ### TaskFlow API ETL Documentation
  This is document for this DAG
  """
```

A DAG can also take parameters if you add arguments to the DAG function. Those arguments are used when you trigger the DAG manually. See [Passing Parameters when triggering dags](https://airflow.apache.org/docs/apache-airflow/stable/dag-run.html#dagrun-parameters).

```python
@dag
def example_dag(email: str = 'me@duyet.net'):
  ...
```

## 2. Tasks

The pipeline above has three Python functions as tasks, each with the `@task` decorator. The function name becomes the `task_id`. This style only needs `@task`. You do not define a function and then wrap it in a `PythonOperator`.

```python
@task
def extract():
  """
  #### Extract task
  This is document for this task - extract().
  A simple Extract task to get data ready for the rest of the data
  pipeline. In this case, getting data from remote data source url.
  """
  src = urllib.request.urlopen(data_source_url)
  data = json.loads(url.read().decode())

  return data
```

Outputs and inputs move between tasks through [XCom](https://airflow.apache.org/docs/apache-airflow/stable/concepts.html#concepts-xcom).
Whatever the task function returns becomes the input of the next tasks. Inputs, outputs, and the relationship between tasks are explicit this way.

Use `@task(multiple_outputs=True)` to split several XCom values when the task returns a dictionary, a list, or a tuple.

Example:

```python
@task(multiple_outputs=True)
def transform(data: dict):
  ...
  return {
    "total_order_value": total_order_value,
    "order_keys": order_keys
  }

output = transform(data)
print(output.total_order_value)
print(output.order_keys)
```

If the function's return type is typed as `Dict`, `multiple_outputs` is also set to `True` automatically.

```python
@task
def identity_dict(x: int, y: int) -> Dict[str, int]:
    return {"x": x, "y": y}
```

Call a decorated function more than once in one DAG and it generates a new `task_id` each time.

```python
@dag()
def taskflow_api_etl():
  @task
  def extract(uid: str):
    # ...
    return data

  # This will generate an operator for each uid
  for uid in user_ids:
    extract(uid)
```

In that example the DAG creates these task ids: `[extract, extract__1, extract__2, ...]`.

## 3. Context

To read the [context](https://blog.duyet.net/2019/08/airflow-context.html), use `get_current_context`.

```python
from airflow.operators.python import task, get_current_context
@task
def my_task():
    context = get_current_context()
    ti = context["ti"]
```

Calling this method outside an execution context raises an error.

## 4. Airflow decorators vs Operator

Taskflow API decorators can be mixed with classic Operators, as below:

```python
# ...
with DAG('send_server_ip', default_args=default_args) as dag:
  get_ip = SimpleHttpOperator(task_id='get_ip', xcom_push=True)

  @task
  def prepare_email(raw_json: str) -> Dict[str, str]:
    external_ip = json.loads(raw_json)['origin']
    return {
      'subject':f'Server connected from {external_ip}',
      'body': f'External IP {external_ip}'
    }

  email_info = prepare_email(get_ip.output)
  send_email = EmailOperator(
      task_id='send_email',
      to='example@example.com',
      subject=email_info['subject'],
      html_content=email_info['body']
  )
```

```python
# ...
@dag
def send_server_ip(default_args=default_args):
  get_ip = SimpleHttpOperator(task_id='get_ip', xcom_push=True)

  @task
  def prepare_email(raw_json: str) -> Dict[str, str]:
    external_ip = json.loads(raw_json)['origin']
    return {
      'subject':f'Server connected from {external_ip}',
      'body': f'External IP {external_ip}'
    }

  email_info = prepare_email(get_ip.output)
  send_email = EmailOperator(
      task_id='send_email',
      to='example@example.com',
      subject=email_info['subject'],
      html_content=email_info['body']
  )

DAG = send_server_ip()
```

## Wrap-up

You can see how a DAG written with the Taskflow API in Airflow 2.0 is simpler and more explicit. See the [Concepts](https://airflow.apache.org/docs/apache-airflow/stable/concepts.html#concepts) page for the details on DAGs, Tasks, Operators, and the rest, and the [Python task decorator](https://airflow.apache.org/docs/apache-airflow/stable/concepts.html#concepts-task-decorator).
