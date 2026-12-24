---
title: R on Jupyter Notebook (Ubuntu 14.04 / 14.10 / 16.04)
description: "Jupyter Notebook is a strong tool for Python developers and data science. If you use R, Jupyter also lets you add an R kernel to the notebook easily."
---

Jupyter Notebook is a strong tool for Python developers and data science. If you use R, Jupyter also lets you add an R kernel to the notebook easily.

![](https://4.bp.blogspot.com/-aQIMnwL9Gxc/WDR00IF9dqI/AAAAAAAAf9w/ZvplzJNUtI8vjWh2nF8_kVJZoYF3fHF9QCLcB/s1600/Screenshot%2Bfrom%2B2016-11-22%2B23-39-25.png)

## Install

1. Install Jupyter Notebook and R

```bash
# Install Jupyter Notebook
pip install jupyter

# Install R
sudo apt-key adv --keyserver keyserver.ubuntu.com --recv-keys E298A3A825C0D65DFD57CBB651716619E084DAB9
sudo add-apt-repository 'deb [arch=amd64,i386] https://cran.rstudio.com/bin/linux/ubuntu xenial/'
sudo apt-get update
sudo apt-get install r-base
```

2. Install the R kernel. Open the R command line.

```bash
root@duyet:~# R

R version 3.2.3 (2015-12-10) -- "Wooden Christmas-Tree"
Copyright (C) 2015 The R Foundation for Statistical Computing
Platform: x86_64-pc-linux-gnu (64-bit)

> install.packages(c('repr', 'IRdisplay', 'crayon', 'pbdZMQ', 'devtools'))
> devtools::install_github('IRkernel/IRkernel')
> IRkernel::installspec()  # to register the kernel in the current R installation

```

3. Start Jupyter Notebook

```bash
jupyter notebook
```

4. Create a new notebook and pick the R kernel

![](https://1.bp.blogspot.com/-msKKn9TC3QM/WDR3Z66_pXI/AAAAAAAAf98/pxS7bxjnjOIKszldYK4vh8ZUH2Q8kui2QCK4B/s1600/kernel-select.png)

## References

Jupyter also supports many other kernels built by the community. See them here: [https://github.com/ipython/ipython/wiki/IPython-kernels-for-other-languages ](https://github.com/ipython/ipython/wiki/IPython-kernels-for-other-languages)

IRkernel: [https://github.com/IRkernel/IRkernel](https://github.com/IRkernel/IRkernel)
