---
title: TensorFlow.js
description: "With TensorFlow.js you can run machine learning models and train them directly in the browser. This short post is the fastest way I know to start with TensorFlow.js."
---

With TensorFlow.js you can run machine learning models, and you can train them directly in the browser. This short post is the fastest way I know to start with TensorFlow.js.

![](https://1.bp.blogspot.com/-WBy6evaOwH8/W1CvMUBZFXI/AAAAAAAAxYI/pa6D8MlcTsQ-VQuwCHAyNcJvMf8RteCLgCK4BGAYYCw/s1600/tensorflowjs.png)

Start with the most basic HTML page of all time:

```html
<html>
  <head></head>
  <body></body>
</html>
```

Then load TensorFlow so you can use the APIs. I use the CDN:

```html
<html>
  <head>
    <!-- Load TensorFlow.js -->
    <!-- Get latest version at https://github.com/tensorflow/tfjs -->
    <script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@0.12.3"></script>
  </head>
</html>
```

The latest version at the time of writing is 0.12.3. Check GitHub for a newer one.

#### A simple regression problem

TensorFlow.js is loaded. I will try a simple problem.  
Suppose we have the equation

**f(x): y = 2x - 1**

That line passes through these points:

**(-1, -3), (0, -1), (1, 1), (2, 3), (3, 5), (4, 7)**

We already know `f(x)`. Give it an `x` and you get the matching `y`. The exercise is to train a model that does not know `f(x)` up front. From pairs of `x` and `y`, can it recover the equation?

I start with a very small neural network: 1 input and 1 output, so a single node. In JavaScript I create a **tf.sequential** and add the layer definition. It is very simple:

```js
const model = tf.sequential()
model.add(tf.layers.dense({ units: 1, inputShape: [1] }))
```

Then I compile the model and set the loss and the optimizer. I use **meanSquaredError** to keep it simple. The optimizer is stochastic gradient descent:

```js
model.compile({
  loss: 'meanSquaredError',
  optimizer: 'sgd',
})
```

To train, I define one tensor `X` for the inputs and another for `Y`:

```js
const xs = tf.tensor2d([-1, 0, 1, 2, 3, 4], [6, 1])
const ys = tf.tensor2d([-3, -1, 1, 3, 5, 7], [6, 1])
```

I train with `fit()`, pass `Xs` and `Ys`, and set `epochs` (how many times it loops over the whole dataset).

```js
await model.fit(xs, ys, { epochs: 500 })
```

Done. After training I have a model. I use it to predict `Y` for a new `X`, for example `X = 10`. Call `predict()` and write the value into a `<div>`.

```js
document.getElementById('output_field').innerText = model.predict(
  tf.tensor2d([10], [1, 1]),
)
```

[![](https://3.bp.blogspot.com/-tZzhHT2HZFo/W1DAagaO5_I/AAAAAAAAxYQ/AckM8BYmLeU_S2hrj5HSHCcxy2829ZS9ACLcBGAs/s1600/Chart%2Bmodel%2BtensorflowJS.png)](https://3.bp.blogspot.com/-tZzhHT2HZFo/W1DAagaO5_I/AAAAAAAAxYQ/AckM8BYmLeU_S2hrj5HSHCcxy2829ZS9ACLcBGAs/s1600/Chart%2Bmodel%2BtensorflowJS.png)

What shows up on screen:

[![](https://4.bp.blogspot.com/-Ge85yyxGclE/W1DAp6BmlZI/AAAAAAAAxYY/DiFfqydtOYoUBHVz5uOYAozPlnCjmI5tQCK4BGAYYCw/s1600/1_cbucRpe0oFey2c_a4ytnjw.png)](https://4.bp.blogspot.com/-Ge85yyxGclE/W1DAp6BmlZI/AAAAAAAAxYY/DiFfqydtOYoUBHVz5uOYAozPlnCjmI5tQCK4BGAYYCw/s1600/1_cbucRpe0oFey2c_a4ytnjw.png)

Image: https://medium.com/tensorflow/getting-started-with-tensorflow-js-50f6783489b2

Here is the full source for the program above:

```html
<html>
  <head>
    <!-- Load TensorFlow.js -->
    <script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@0.12.3"></script>

    <!-- Place your code in the script tag below. You can also use an external .js file -->
    <script>
      // Notice there is no 'import' statement. 'tf' is available on the index-page
      // because of the script tag above.

      // Define a model for linear regression.
      const model = tf.sequential()
      model.add(tf.layers.dense({ units: 1, inputShape: [1] }))

      // Prepare the model for training: Specify the loss and the optimizer.
      model.compile({ loss: 'meanSquaredError', optimizer: 'sgd' })

      // Generate some synthetic data for training.
      const xs = tf.tensor2d([1, 2, 3, 4], [4, 1])
      const ys = tf.tensor2d([1, 3, 5, 7], [4, 1])

      // Train the model using the data.
      model.fit(xs, ys, { epochs: 10 }).then(() => {
        // Use the model to do inference on a data point the model hasn't seen before:
        // Open the browser devtools to see the output
        model.predict(tf.tensor2d([5], [1, 1])).print()
      })
    </script>
  </head>

  <body></body>
</html>
```

That is a very simple model trained with TensorFlow.js. From here you can build a deep learning app right in the browser.

#### References

- [Getting Started with TensorFlow.js](https://medium.com/tensorflow/getting-started-with-tensorflow-js-50f6783489b2)

Have fun. Leave a comment if anything is unclear :D
