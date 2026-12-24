---
title: Use PyTorch with a Free GPU on Google Colab
description: "Google Colab (https://colab.research.google.com/) is a Jupyter/iPython from Google (think iPython + Google Drive). It gives you a notebook environment with a free Python 2/3 backend. Google Colab is useful for sharing, teaching, and teamwork on machine learning projects."
---

[Google Colab](https://blog.duyet.net/2017/11/colaboratory-research-google.html#.WxPuK0jRDIU) ([https://colab.research.google.com/](https://colab.research.google.com/)) is a Jupyter/iPython from Google (think iPython + Google Drive). It gives you a notebook environment with a free Python 2/3 backend. Google Colab is useful for sharing, teaching, and teamwork on machine learning projects.

![](https://4.bp.blogspot.com/-SdOdKIqi8Q0/WxPzp07jlfI/AAAAAAAAubY/BdjBxk-frPgTZKvNR8CTYpBgUwRcF9SQACLcBGAs/s640/35226d9fbc661ced1c5d17e374638389178c3176.png)

## GPU

One thing Google just added to Colab is a free GPU backend for 12 hours straight. The details:

1. The GPU used in the backend is a K80 (at this moment).
2. The 12-hour limit is for a continuous assignment of virtual machine (VM).

[![](https://2.bp.blogspot.com/-ERE_NP9B2Cg/WxPu3W9_8QI/AAAAAAAAua4/CU2FES_GEI44uZ0UK8B-rKC4Xw0HjWQTQCK4BGAYYCw/s320/NVIDIA-Tesla-K80-GPU.jpg)](https://2.bp.blogspot.com/-ERE_NP9B2Cg/WxPu3W9_8QI/AAAAAAAAua4/CU2FES_GEI44uZ0UK8B-rKC4Xw0HjWQTQCK4BGAYYCw/s1600/NVIDIA-Tesla-K80-GPU.jpg)
That means you can keep using a GPU after 12 hours by connecting to a different VM.

## Turn the GPU on

1. Open a Colab notebook
2. Go to Edit > Notebook Settings, and set Hardware accelerator to GPU

[![](https://1.bp.blogspot.com/-2xNbbfzx6Og/WxPwkZc_LoI/AAAAAAAAubA/6b-NZMa9t_komNhrKg6-pXGiBi0WrETcACLcBGAs/s1600/colab-gpu.PNG)](https://1.bp.blogspot.com/-2xNbbfzx6Og/WxPwkZc_LoI/AAAAAAAAubA/6b-NZMa9t_komNhrKg6-pXGiBi0WrETcACLcBGAs/s1600/colab-gpu.PNG)

## Install PyTorch

Run this in a notebook cell

```py
# http://pytorch.org/
from os import path
from wheel.pep425tags import get_abbr_impl, get_impl_ver, get_abi_tag
platform = '{}{}-{}'.format(get_abbr_impl(), get_impl_ver(), get_abi_tag())

accelerator = 'cu80' if path.exists('/opt/bin/nvidia-smi') else 'cpu'

!pip install -q http://download.pytorch.org/whl/{accelerator}/torch-0.3.0.post4-{platform}-linux_x86_64.whl torchvision
import torch
```

[![](https://4.bp.blogspot.com/-2aTYdl7YiPU/WxP1ssgciWI/AAAAAAAAubk/3eVKYTfmde8aKVoYdbUXd5dc9yY7cohFgCLcBGAs/s1600/colab-gpu-2.PNG)](https://4.bp.blogspot.com/-2aTYdl7YiPU/WxP1ssgciWI/AAAAAAAAubk/3eVKYTfmde8aKVoYdbUXd5dc9yY7cohFgCLcBGAs/s1600/colab-gpu-2.PNG)

And that's it!
