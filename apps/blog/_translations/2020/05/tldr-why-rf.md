---
title: "TL;DR: Random Forest Instead of a Neural Network"
description: "Random Forest and neural networks are different techniques that can be used in some of the same domains. When do you pick one instead of the other?"
---

Neural networks have shown they beat some machine learning algorithms across a lot of domains. A neural network still needs so many parameters (variables) that we cannot really control them, or understand all of them. Second, if you only care about the prediction, a neural network is fine. In industry, we (or our managers) need a model that can explain what a feature or variable means.

The difference: Random Forest is a machine learning method. Neural networks belong to deep learning.

![](/media/2020/why-rf/nn-rf.svg)

# Why use Random Forest

- The basic reason to use Random Forest instead of a decision tree (DT) is that RF combines many DTs into one model and gets a better result. Experiments have shown that.
- The model is interpretable.
- RF also helps reduce overfitting.

# When to use Random Forest instead of a neural network

- Random Forest uses less compute and does not need a GPU.
- Neural networks need a lot of data, and they also create a lot of features that raise accuracy but do not mean much to a person.
- If you are rich, you have a lot of machines, and you do not need an explanation, only the result, use a neural network.
- If you need the variables to be interpretable, and you want to tune them easily, use Random Forest.

![](/media/2020/why-rf/meme.jpeg)

# References

- [3 Reasons to Use Random Forest® Over a Neural Network: Comparing Machine Learning versus Deep Learning](https://www.kdnuggets.com/2020/04/3-reasons-random-forest-neural-network-comparison.html)
- [Random Forest® vs Neural Networks for Predicting Customer Churn](https://www.kdnuggets.com/2019/12/random-forest-vs-neural-networks-predicting-customer-churn.html)
- https://www.kdnuggets.com/2019/08/activestate-decision-tree-random-forest-xgboost.html
