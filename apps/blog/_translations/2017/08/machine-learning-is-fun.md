---
title: "Machine Learning is Fun! (Vietnamese version)"
description: "This Machine Learning is Fun! series is my abridged translation of the original by ageitgey. A lot of people already care about machine learning, and the series walks from the basics to a deeper view of the field."
---

This _"Machine Learning is Fun!"_ series is my abridged translation of the original by ageitgey. I am sure a lot of you already care about machine learning, or are starting to. "Machine Learning is Fun!" should give you a view of the machine learning world, from the basics to the deep end.  
Original: **[https://medium.com/@ageitgey/machine-learning-is-fun-80ea3ec3c471](https://medium.com/@ageitgey/machine-learning-is-fun-80ea3ec3c471)**

You have heard a lot of people talk about machine learning, but it is all pretty vague?

This series is for anyone who wants to learn machine learning and does not know where to start. I bet a lot of people tried to read [this Wikipedia article on machine learning](http://en.wikipedia.org/wiki/Machine_learning), got disappointed, and gave up because of the definitions in there.

## What is machine learning?

**Machine Learning** is the idea of one general algorithm that can tell you something about different sides of a dataset, without you writing any special code to solve the problem. Instead of writing code, you pour data into the algorithm and it builds the logic from that data.

For example, one basic kind of algorithm is a classification algorithm. It splits data into different groups. An algorithm used to recognize handwritten numbers can also classify email (into _spam_ and _not spam_) without rewriting the code.

The two problems use the same algorithm, with different data.

![](https://2.bp.blogspot.com/-D4vekDbu6zs/WZ6_chAbYAI/AAAAAAAAmu4/r-VHzqHLRU42sWwYbiGBvI4Dwt28tEDmACK4BGAYYCw/s1600/1-YXiclXZdJQVJZ0tQHCv5zw.png)
This machine learning algorithm is a black box. It can be used to solve many different classification problems.

"Machine Learning" is an umbrella term that covers a lot of algorithms like the one above.

## Two kinds of machine learning algorithms

Machine learning algorithms split into two big groups: **supervised learning** and **unsupervised learning**. The difference is simple, but it matters.

### Supervised Learning

Suppose you work in real estate. Your company is growing fast, and you hire a pile of interns. There is a problem. You can glance at a house and price it accurately. The interns have no experience, and they do not know what each house is worth.

To help them, you decide to write a small app that can estimate the price of a house from _area, the surrounding neighborhood, and so on._

You write down every house sold in the city over 3 months. For each house you record everything: *number of bedrooms, area (square feet), neighborhood, and so on.* The most important field is the final **price** the house sold for:

![](https://2.bp.blogspot.com/-7DRTp5Ofqy4/WZ7VRwU-M7I/AAAAAAAAmvI/Avf9qEmfx-QDS8HQFDdZr_7CToD90TRQACK4BGAYYCw/s400/1-ZWYX9nwsDFaNOW4jOrHDkQ.png)
We now have "training data"

With "training data" like that, we want an app that can estimate the price of another similar house:

![](https://3.bp.blogspot.com/-tp1oaKbTNZ8/WZ7V8meET8I/AAAAAAAAmvU/bIz89XfrHqYiFtmJ-Or7mQJUO-6_2XYsgCK4BGAYYCw/s400/1-V0OXzLOPtpU13MVVrlZJjA.png)

We want to use the training data to predict the price of other houses.

This is called **supervised learning**. You know the price each house sold for. In other words, you know the answer, and from there you can work out the logic of the problem.

To build this app, you feed the training data for each house into a machine learning algorithm. The algorithm tries to find which calculation makes the numbers work.

It is like finding the operators in the math exercises we did in first grade:

![](https://3.bp.blogspot.com/-4yEkrKUv448/WZ7XZPESABI/AAAAAAAAmvg/u4t-5NgVvgEZJI4C4uql3JV1k9cv_iXigCK4BGAYYCw/s1600/1-SihYXaJQS3T6tOwqJ6fzPw.png)

From the table, can you find which operations produce the result on the right? You know you have to "do something" with the numbers on the left to get the answer on the right.

With **supervised learning**, you let the computer find those relationships for you. Once you know which operations solve a few problems of this kind, you can solve any other problem of the same kind.

### Unsupervised Learning

Back to the real estate example. Suppose you **do not know** anything about the **price**. With only area, location, and so on, you can still do a few interesting things. This is called **unsupervised learning**.

![](https://4.bp.blogspot.com/-ZlPmwL679Xg/WZ7fOZuyZII/AAAAAAAAmvw/lp9BkHOIZ9AkmIxqpXtNOpDqqKedrBSZQCK4BGAYYCw/s400/1-mUJw2yL4-OBI25xUKS7_Bg.png)

Even if you cannot predict the house price, you can still do a few other interesting things with machine learning

This problem is like someone handing you a pile of files and saying _"I don't know what these numbers mean, but I think you might find a pattern, or split them into groups, or something else. OK?"_

So what can we do with this data? For a start, you can have an algorithm automatically split the data into different market groups. *You might find that buyers near a university like small houses with many bedrooms, while buyers in the suburbs prefer 3 bedrooms and a larger area.* Knowing those customer types helps a lot with business strategy.

Another interesting thing you can do is automatically spot houses that stand out (outliers). You can put your best salespeople on those outlier houses (large villas, high value), because the commission is higher.

The rest of this post focuses on supervised learning. That does not mean unsupervised learning is less useful or less interesting. In practice, unsupervised learning is getting more important, because it can be applied without labels and still produce a correct result.

Note: there are [many other kinds of machine learning algorithms](https://en.wikipedia.org/wiki/Machine_learning#Algorithm_types). Supervised learning and unsupervised learning are the two basic groups, and the best place to start.

## Is estimating the price of a house really "learning"?

As humans, our brains can approach any problem and learn how to solve it without detailed instructions. If you have sold houses for a long time, you can feel the right price by instinct. The goal of AI is to repeat that with a computer.

But today's machine learning algorithms are still not that good. They only solve very specific, limited problems. We should probably define _"learning"_ here as _"finding a way to solve a specific problem from a few examples"._

Unfortunately _"finding a way to solve a specific problem from a few examples"_ is not a good name. People shortened it to _"Machine Learning"_.

## Let’s write that program!

So how do you code the program for the example above? Think for a moment before you read on.

If you know nothing about machine learning, the usual way is to try to write a few basic rules to estimate a house price, like this:

```python
def estimate_house_sales_price(num_of_bedrooms, sqft, neighborhood):
  price = 0
  # In my area, the average house costs $200 per sqft
  price_per_sqft = 200
  if neighborhood == "hipsterton":
    # but some areas cost a bit more
    price_per_sqft = 400
  elif neighborhood == "skid row":
    # and some areas cost less
    price_per_sqft = 100
  # start with a base price estimate based on how big the place is
  price = price_per_sqft * sqft
  # now adjust our estimate based on the number of bedrooms
  if num_of_bedrooms == 0:
    # Studio apartments are cheap
    price = price - 20000
  else:
    # places with more bedrooms are usually
    # more valuable
    price = price + (num_of_bedrooms * 1000)
 return price
```

Even if you spend hours more coding this program, it will never be perfect, and it will be hard to maintain.

Why not let the computer find the result for you?

```python
def estimate_house_sales_price(num_of_bedrooms, sqft, neighborhood):
  price = <computer, please do some math for me>
  return price
```

One way to think about it: you know **price** is a combination of **number of bedrooms**, **square footage**, and **neighborhood**. If you can show how each part affects the final price, there is probably some ratio that combines the three numbers into a **price**.

With that in mind, you can shrink the original program to this:

```python
def estimate_house_sales_price(num_of_bedrooms, sqft, neighborhood):
 price = 0
 # a little pinch of this
 price += num_of_bedrooms * .841231951398213
 # and a big pinch of that
 price += sqft * 1231.1231231
 # maybe a handful of this
 price += neighborhood * 2.3242341421
 # and finally, just a little extra salt for good measure
 price += 201.23432095
 return price
```

We have these special numbers: **0.841231951398213**, **1231.1231231**, **2.3242341421**, and **201.23432095**. These are the **weights**. If you can find the perfect weights that fit every house, the program can predict the price!

A silly way I could find the best weights:

**Step 1:** Set every weight to **1.0**

```python
def estimate_house_sales_price(num_of_bedrooms, sqft, neighborhood):
  price = 0
  # a little pinch of this
  price += num_of_bedrooms * 1.0
  # and a big pinch of that
  price += sqft * 1.0
  # maybe a handful of this
  price += neighborhood * 1.0
  # and finally, just a little extra salt for good measure
  price += 1.0
  return price
```

**Step 2:** For every house in the training data whose price you know, use the program above to guess the price and see how far that guess is from the real price:

![](https://4.bp.blogspot.com/-MgQcwDBEWHA/WZ7xaC-Tp6I/AAAAAAAAmwA/LJYNP7_bj3UGg8KHy8jklH575pnPi0RVQCK4BGAYYCw/s640/1-Dih1jJrDpqF0NJsWkA1qgw.png)

Use the function to predict the house price

For example, the first row actually sold for $250,000, but our function guessed $178,000, off by $72,000.

Now add up the squared differences for every house in the dataset. Suppose you have 500 houses, and the sum of squared differences between our price guess and reality is $86,123,373. That number is how "wrong" the program is.

Then divide that sum by 500 to get the average difference per house. Call that average error the **cost function**.

If you can get the cost to 0 by changing the weights, your function is perfect. That means, in every case, the function guesses the price of every house you feed in from the data exactly.

And that is also our job: get the cost as low as possible by trying different weights.

**Step 3:** Repeat step 2 for **every possible combination of weights**. Find the combination that gets the cost closest to 0. Once you find that set of weights, the problem is solved!

Pretty simple, right? You take a few rows of data, do three simple steps, and you have a program that can guess the price of any house.

But wait, look again. A few things will surprise you:

1.  That "silly" method can beat the experts.
2.  Your function is kind of silly. It does not know what "square feet" or "bedrooms" means. All it knows is how to find a number that gets the right result.
3.  You also will not know why those weights make the function return the right result. So you also cannot understand it well enough to prove that it works correctly.
4.  Imagine that instead of passing "sqft" and "num_of_bedrooms", the predict function takes an array of numbers. Say each number is the brightness of a pixel from a camera mounted on the front of your car. Instead of predicting a house price, you might get a program called "degrees_to_turn_steering_wheel". You just wrote a program that drives a car!!

That is wild :v

## Trying "every possible combination of weights" in step 3

Of course you can try every combination of numbers. Either you get a good result, or you try for the rest of your life.

To avoid that, math has many ["smarter" ways](http://en.wikipedia.org/wiki/Gradient_descent) to find these weights quickly, without trying too many times. Here is one:

First, write a simple expression for the cost from step 2 above:

![](https://4.bp.blogspot.com/-XnoSTAV8CZQ/WZ7-fKsrzxI/AAAAAAAAmwQ/e1kpM0DWYzEs7CMUULnitqcYFN2WxVBfQCK4BGAYYCw/s320/1-4j82aAIUGQKKUmKcHLMWJQ.png)

cost function.

Now rewrite it in machine learning notation (if you do not follow it, that is fine, you can skip it):

![](https://1.bp.blogspot.com/-jmeth13UgKk/WZ7_CMpMtAI/AAAAAAAAmwc/1fhYDMOhB4Esd0UMaSDdKTKi7worsotmACK4BGAYYCw/s320/1-ZyboMOVQ5zOv0ZTC4a3usA.png)

θ stands for the weights. J(θ) means the cost of the current weights.

The formula above is how wrong our price-estimate function is for the weight set θ.

If we plot every value of the expression J(θ) for the possible weights against number_of_bedrooms and sqft, the chart can look like this:

![](https://3.bp.blogspot.com/-MZCl2xFdqh0/WZ7__5U7v6I/AAAAAAAAmwo/7itVMkNTCg8RNc1_D6gef7WuKttfNqntQCK4BGAYYCw/s1600/1-uorFgyflbSMtvfSo9hlI1A.png)

The vertical axis is cost. The cost function graph is shaped like a bowl.

In the figure above, the lowest blue point is where the cost is lowest, so the program has the lowest error. Higher points have more error. So if we can find weights that take us to the lowest point on the graph, we have the answer!

![](https://2.bp.blogspot.com/-VqLBDjIZ17E/WZ8BBMfMMgI/AAAAAAAAmw0/Q4U93xFRgpY0OQwi7vxRxCqZk0ZmZG79wCK4BGAYYCw/s1600/1-prsH6EfJmFqdmFElj1Ht8g.png)

So we adjust the weights, like "walking down into the valley" on the graph to find the lowest point. If we adjust a little at a time and always go downhill, we find the minimum without trying too many weights.

If you still remember algebra, the derivative of a function tells you whether the function is increasing (pointing up) or decreasing (pointing down) at every tangent point. That means you know the slope at every point on the graph.

So if we take the derivative of the cost function, evaluate the derivative at that point, and subtract that value from each weight, each step moves us toward the lowest point on the graph.

The method above is one of the best ways to find the optimal weights. People call it **batch gradient descent**. If you want to go deeper, read this: [http://hbfs.wordpress.com/2012/04/24/introduction-to-gradient-descent/](http://hbfs.wordpress.com/2012/04/24/introduction-to-gradient-descent/).

## What I skipped over quickly

The 3-step algorithm above is called **multivariate linear regression**. You can estimate an expression that fits every row of data you have. Then you use that expression to guess the price of other houses, based on the prices of houses already in the past data. This is a very good idea, and you can actually ship it.

But the idea I presented only holds in the simple case. There are exceptions. House prices do not always follow one line, one fixed rule.

Luckily there are other algorithms that can handle this, and that can handle non-linear data, such as [neural networks](http://en.wikipedia.org/wiki/Artificial_neural_network) or [SVMs](http://en.wikipedia.org/wiki/Support_vector_machine) with [kernels](http://en.wikipedia.org/wiki/Kernel_trick). You can also use linear regression more cleverly, so the line fits the data better.

I also skipped **overfitting**. That is when the weights fit and guess every house in the training data correctly, but fail on houses outside the dataset.  
There are ways to deal with this, such as [regularization](http://en.wikipedia.org/wiki/Regularization_%28mathematics%29#Regularization_in_statistics_and_machine_learning) and [cross-validation](http://en.wikipedia.org/wiki/Cross-validation_%28statistics%29) on the dataset. Learning how to handle these problems is also part of applying machine learning successfully.

## Is machine learning all-powerful?

Once you see machine learning solve very hard problems easily (face recognition, handwriting), people often think machine learning can solve any problem if you have enough data.

But remember: machine learning only works if the problem is solvable with the data you have.

For example, if you build a model to predict house prices from the kinds of plant pots in front of the house, it will never work. House prices and plant pots have nothing to do with each other.

![](https://1.bp.blogspot.com/-xXiF8XbGbto/WZ_y2OzLlZI/AAAAAAAAmxI/svEAy3KMragCxXKGxF0sYLZDVBkHv_rAQCK4BGAYYCw/s1600/1-N6pxRoVoEoedFELL2HdxbA.png)

So remember: if an expert **cannot** use the data to solve the problem, the computer cannot either.

## How to learn more about machine learning

The author made a course [that walks through this series step by step, including the code](https://www.lynda.com/Data-Science-tutorials/Machine-Learning-Essential-Training-Value-Estimations/548594-2.html?lpk35=9149&utm_medium=ldc-partner&utm_source=CMPRC&utm_content=524&utm_campaign=CD20575&bid=524&aid=CD20575).  
If you want to go deeper, try [Andrew Ng's Machine Learning course on Coursera](https://www.coursera.org/course/ml).  
You can also try all kinds of algorithms in Python's [Scikit-learn](http://scikit-learn.org/stable/) library.
