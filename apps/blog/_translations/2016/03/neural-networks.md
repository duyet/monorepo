---
title: "What Is a Neural Network?"
description: "What is a neural network?"
---

In biology, a neural network is a set of nerves connected to each other. In deep learning, neural networks means an artificial neural network, built from layers of neurons.

[![](https://1.bp.blogspot.com/-IrbvGQYE780/Vvai3HWIZKI/AAAAAAAASX8/Bk--e7sYx8cmsbgq8aooy7bUKKr80wKVw/s1600/500px-Network3322.png)](https://blog.duyet.net/2016/03/neural-networks.html)

Deep learning is built on a network of artificial neurons, organized into layers. The result of each layer represents features for the higher layer (the layer after it).

In the figure above, values received at Layer 1 pass through the layers to the last one. Layer 1 is the input layer. Layer 4 is the output layer. The layers in between are hidden layers.

In this model, higher layers "understand" the values just produced by the layer before them.
For example, I want to use deep learning to process images. Layer 1 takes the pixels of the image as input. This first layer is trained to recognize basic shapes of an object. Higher layers use those shapes to "understand" what the shapes represent.

If you use a few thousand face photos and tell the neural network "hey, that's my face", you are training it that this is someone's face. After that teaching, deep learning can recognize your face in almost any photo.

![](https://3.bp.blogspot.com/-s09yeLJlwco/VvanP5YXsHI/AAAAAAAASYI/l4obeqtpYE47osQAX3RzKsETB_ZJaxedQ/s320/face_2259240b.jpg)

The newest deep learning projects do not need a human to train them. This is called unsupervised learning. It lets an AI understand concepts without labels. In 2012, a few Google engineers published "[Building High-level Features Using Large Scale Unsupervised Learning](http://static.googleusercontent.com/media/research.google.com/vi//archive/unsupervised_icml2012.pdf)". They used a 9-layer neural network with 1 billion connections. The network was given 10 million images of 200x200 pixels to learn from. The result was 15.8% accuracy identifying 22,000 kinds of objects (human faces, cat faces, hands, feet, and so on), without ever being told what was in the images.

[![](https://4.bp.blogspot.com/-D-C2nNiovcc/VvapVS7SKnI/AAAAAAAASYU/bQQY28g_UUcGXv-TsrfUwEpqF5S4SpFkQ/s640/wallpaper-2870969.jpg)](https://4.bp.blogspot.com/-D-C2nNiovcc/VvapVS7SKnI/AAAAAAAASYU/bQQY28g_UUcGXv-TsrfUwEpqF5S4SpFkQ/s1600/wallpaper-2870969.jpg)

Right now, deep learning is applied well to speech recognition, natural language processing, image processing, and other applications.
