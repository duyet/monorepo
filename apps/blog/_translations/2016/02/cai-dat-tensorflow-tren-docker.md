---
title: "Install TensorFlow on Docker"
description: "Docker is always a fast, safe way to package and ship apps. Below is how I install TensorFlow inside a Docker container."
---

Docker is always a fast, safe way to package and ship apps. Below is how I install TensorFlow inside a Docker container.

![](https://2.bp.blogspot.com/-ALrzO2lz1Hk/VrTSHtGlC8I/AAAAAAAAPHE/ZFPNvhh_PPA/s400/CYJ-8P4WkAQtAqp.png)

## Install Docker

I use Ubuntu 15.10. You can see how to install Docker for each OS on Docker's site: [https://docs.docker.com/engine/install/ubuntu/](https://docs.docker.com/engine/install/ubuntu/)

## Launch a Docker

Google/TensorFlow publishes TensorFlow Docker images on Docker Hub:

- `tensorflow/tensorflow:latest`: TensorFlow CPU binary image (Python 3).
- `tensorflow/tensorflow:latest-devel`: CPU Binary image plus source code.
- `tensorflow/tensorflow:latest-gpu`: TensorFlow GPU binary image (requires NVIDIA Docker).
- `tensorflow/tensorflow:latest-devel-gpu`: GPU Binary image plus source code.

Pick the image that matches what you need.

After Docker is installed and the container is running, run this to set up the TensorFlow environment:

```bash
$ docker run -it tensorflow/tensorflow:latest
```

To run Jupyter notebook from inside the container, add a port mapping:

```bash
$ docker run -it -p 8888:8888 tensorflow/tensorflow:latest
```

If you use TensorFlow with GPU support, install the NVIDIA Docker runtime first. Then run:

```bash
$ docker run -it --gpus all tensorflow/tensorflow:latest-gpu
```

Note: GPU support requires:

- The NVIDIA Docker runtime installed
- A compatible NVIDIA GPU driver
- A CUDA toolkit that matches the TensorFlow version

## Check the install

See the install check in [this post](https://blog.duyet.net/2016/02/tensorflow-huong-dan-cai-at-tren-ubuntu.html).

## Update for 2025: modern options

This post was written in 2016. Here are the important updates for running TensorFlow on Docker in 2025:

### TensorFlow 2.x vs 1.x

- The original post uses TensorFlow 0.6.0 (very old)
- TensorFlow 2.x has been the standard since 2019
- The API has changed a lot. Use the docs at [tensorflow.org](https://tensorflow.org)

### Docker Compose for a more complex setup

Instead of running Docker commands directly, use Docker Compose for larger projects:

```yaml
version: '3.8'
services:
  tensorflow:
    image: tensorflow/tensorflow:latest
    ports:
      - '8888:8888' # Jupyter notebook
    volumes:
      - ./data:/workspace/data
      - ./notebooks:/workspace/notebooks
    working_dir: /workspace
```

### Python version

- TensorFlow 2.x requires Python 3.8+
- Python 2.7 is no longer supported

### Alternatives

- **JAX**: A more modern ML framework, also with Docker support
- **PyTorch**: A strong Docker ecosystem
- **Kubernetes**: For large scale, instead of a single Docker host

Official TensorFlow Docker docs: [https://hub.docker.com/r/tensorflow/tensorflow](https://hub.docker.com/r/tensorflow/tensorflow)
