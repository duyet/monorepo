---
title: "Install TensorFlow"
description: "Install TensorFlow."
---

[Tensorflow](http://tensorflow.org/) is an open source machine learning library. It runs on a data flow model. There are already many introductions to TensorFlow. It was first designed for research at Google Brain, for machine learning projects.

> **Note:** This post is from 2016, about TensorFlow 0.6.0. The current version is TensorFlow 2.x, with a completely different install and API. See the [official docs](https://www.tensorflow.org/install) for the latest install guide.

TensorFlow is written in C++ and Python. There are many ways to install it. It runs on one CPU or many, on GPUs, and you can move from desktop to mobile to server without rewriting the code.

![](https://3.bp.blogspot.com/-R2h5LWtXLa4/VrTTs4StSYI/AAAAAAAAPHQ/AewU2C9IqOo/s320/logo-alt%25402x.png)

## System requirements

- TensorFlow supports Python 2.7 and Python 3.3+. I use Ubuntu, so Python is already installed.
- The TensorFlow GPU build needs Cuda Toolkit 7.0 and cuDNN v2. Install steps are [here](https://github.com/tensorflow/tensorflow/blob/master/tensorflow/g3doc/get_started/os_setup.md#optional-install-cuda-gpus-on-linux).

## Install with pip

Pip is the package manager for Python modules.

Install pip:

```bash
# Ubuntu/Linux 64-bit
$ sudo apt-get install python-pip python-dev

# Mac OS X
$ sudo easy_install pip
```

Then install TensorFlow:

```bash
# Ubuntu/Linux 64-bit, CPU only:
$ sudo pip install --upgrade https://storage.googleapis.com/tensorflow/linux/cpu/tensorflow-0.6.0-cp27-none-linux_x86_64.whl
```

Install the GPU build:

```bash
# Ubuntu/Linux 64-bit, GPU enabled:
$ sudo pip install --upgrade https://storage.googleapis.com/tensorflow/linux/gpu/tensorflow-0.6.0-cp27-none-linux_x86_64.whl
```

Install on Mac OS X. CPU only, no GPU support:

```bash
# Mac OS X, CPU only:
$ sudo easy_install --upgrade six
$ sudo pip install --upgrade https://storage.googleapis.com/tensorflow/mac/tensorflow-0.6.0-py2-none-any.whl
```

## Check the install

Check whether TensorFlow installed. Open a terminal and try the Python below. An error means the install failed.

```bash
$ python
...
>>> import tensorflow as tf
>>> hello = tf.constant('Hello, TensorFlow!')
>>> sess = tf.Session()
>>> print(sess.run(hello))
Hello, TensorFlow!
>>> a = tf.constant(10)
>>> b = tf.constant(32)
>>> print(sess.run(a + b))
42
>>>
```

## Install on Docker

Another approach that is also recommended is to install inside Docker. See [this post](https://blog.duyet.net/2016/02/cai-dat-tensorflow-tren-docker.html).
