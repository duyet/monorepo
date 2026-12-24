---
title: Install Apache Airflow with Docker Compose
description: "How I set up a local Apache Airflow dev environment with Docker Compose."
---

How I set up a local Apache Airflow dev environment with Docker Compose.

> **Note (2025)**: This post uses Airflow 1.10.4 and the `puckel/docker-airflow` image, which is no longer maintained. For Airflow 2.x, use the [official Docker image](https://airflow.apache.org/docs/apache-airflow/stable/howto/docker-compose/index.html) from Apache Airflow.

**TL;DR** Example source for this post: https://github.com/duyet/airflow-docker-compose

![Airflow in Docker Compose](https://1.bp.blogspot.com/-vBHaHxwvMFw/XWQHodWBFeI/AAAAAAABGCg/Hdlx-I1PSx8_Gip6o7N_2mejUSsT2TCigCLcBGAs/s1600/Screen%2BShot%2B2019-08-26%2Bat%2B11.22.59%2BPM.png)

# 1. Project layout

Set up the project like this. The `dags` folder holds Airflow's Python DAGs.

```bash
.
├── dags
│   └── first_dag.py
├── Dockerfile
└── docker-compose.yaml
```

## 1.1 `Dockerfile`

Contents of `Dockerfile`:

```dockerfile
FROM puckel/docker-airflow:1.10.4
COPY dags /usr/local/airflow/dags
# RUN pip install <packages> ...
```

Here I extend the image from [Puckel](https://github.com/puckel/docker-airflow) and `COPY` the `dags` folder into the image. You can install more libraries with Docker `RUN <cmd>`.

## 1.2 `docker-compose.yaml`

Contents of `docker-compose.yaml`:

```yaml
version: '2.1'

services:
  postgres:
    image: postgres:9.6
    environment:
      - POSTGRES_USER=airflow
      - POSTGRES_PASSWORD=airflow
      - POSTGRES_DB=airflow
    volumes:
      - /tmp/postgres-data:/var/lib/postgresql/data

  webserver:
    build: .
    restart: always
    depends_on:
      - postgres
    environment:
      - LOAD_EX=n
      - EXECUTOR=Local
      - AIRFLOW__CORE__SQL_ALCHEMY_CONN=postgresql+psycopg2://airflow:airflow@postgres:5432/airflow
    volumes:
      - ./dags:/usr/local/airflow/dags
      - /tmp/airflow_logs:/root/airflow/logs
    ports:
      - '8080:8080'
    command: webserver
    healthcheck:
      test: ['CMD-SHELL', '[ -f /usr/local/airflow/airflow-webserver.pid ]']
      interval: 30s
      timeout: 30s
      retries: 3

  scheduler:
    build: .
    restart: always
    depends_on:
      - postgres
    environment:
      - LOAD_EX=n
      - EXECUTOR=Local
      - AIRFLOW__CORE__SQL_ALCHEMY_CONN=postgresql+psycopg2://airflow:airflow@postgres:5432/airflow
    volumes:
      - ./dags:/usr/local/airflow/dags
      - /tmp/airflow_logs:/root/airflow/logs
    command: scheduler
```

The compose file has these services:

- Postgres
- Airflow Webserver
- Airflow Scheduler

Mount `./dags:/opt/airflow/dags` to link the `dags` folder into the Docker instance.

> Note: mount `/root/airflow/logs` so the webserver can read logs from the scheduler.

# 2. Run Docker Compose

From the project directory:

```bash
docker-compose up
```

![Docker Compose Up - Terminal](https://1.bp.blogspot.com/-ITYnJ2ylqug/XWQGI_t08CI/AAAAAAABGCM/NjRtqyCsJlYw1mWgdVYzkNX1bqBTSf47QCLcBGAs/s1600/Screen%2BShot%2B2019-08-26%2Bat%2B11.12.49%2BPM.png)

Open Airflow: http://localhost:8080

![Airflow UI in Local](https://1.bp.blogspot.com/-odCDCFx2JsY/XWQG6olVq7I/AAAAAAABGCU/9qEsVmVoMGwMgja_aifZlrU8vUk5ZIeVgCLcBGAs/s1600/Screen%2BShot%2B2019-08-26%2Bat%2B11.20.36%2BPM.png)

From here I can write and test DAGs by putting them in `dags`.

Good luck.

# References

- https://github.com/duyet/airflow-docker-compose
- [puckel/docker-airflow](https://github.com/puckel/docker-airflow)
- https://towardsdatascience.com/getting-started-with-airflow-using-docker-cd8b44dbff98
