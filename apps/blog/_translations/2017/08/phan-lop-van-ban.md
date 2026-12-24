---
title: Text Classification
description: "In machine learning and NLP, text classification is a classic text problem. You assign category labels to a new document based on how similar it is to the labeled documents in the training set."
---

In machine learning and NLP, text classification is a classic text problem. You assign category labels to a new document based on how similar it is to the labeled documents in the training set.

Applications are pretty varied: _spam filtering, sentiment analysis, news classification, and more._

Below I sketch the steps for classifying text, a few techniques people usually use, the libraries, and keywords so you can dig into the details in other posts.

Note: this post is for anyone looking into NLP and machine learning. I use Python and R. What I write may not be 100% accurate, so if you work in this field, feel free to correct the post.

## The general pipeline

Classification can use many techniques. In general the steps are:

- **Preprocess the text:** drop punctuation, fix spelling, drop bad characters, and so on.
- **Represent the text** as a **vector** (often called modeling the text, or vectorizing the text). You usually have to:

- Tokenize (tokenizer, n-gram, and so on; Vietnamese has the well-known [vnTokenizer](http://mim.hus.vnu.edu.vn/phuonglh/softwares/vnTokenizer) library), and drop stopwords (words that show up a lot but do not carry much meaning: _a, the, in, of, ...; thì, là, nên, ..._).
- Vectorize the text (feature vector) with techniques such as [Bag of Words](https://en.wikipedia.org/wiki/Bag-of-words_model), [TF-IDF](https://en.wikipedia.org/wiki/Tf%E2%80%93idf), and so on.  
  The dimension of this vector equals the number of tokens (it can reach 100,000 or 10,000,000 dimensions). That is a problem for the feature vector. PCA, SVD, and similar techniques can deal with it.

- **Classify the text** after it is vectorized. Pick a model, a classification algorithm ([SVM](http://scikit-learn.org/stable/modules/svm.html), [CNN text classifier](https://github.com/dennybritz/cnn-text-classification-tf), [Native-Bayes](http://scikit-learn.org/stable/modules/naive_bayes.html), [Decision Trees](http://scikit-learn.org/stable/modules/tree.html), [K-means](http://scikit-learn.org/stable/modules/clustering.html), [LDA - topic clustering](http://scikit-learn.org/stable/modules/generated/sklearn.decomposition.LatentDirichletAllocation.html), and so on). This step includes:

- **Train** and **evaluate** the model: split the data into train and test sets to evaluate the model.
- Try other models and parameters, evaluate again, until the result is good. This is called *model selection*.
- You can evaluate a model with an [ROC curve](https://en.wikipedia.org/wiki/Receiver_operating_characteristic), [precision/recall](https://en.wikipedia.org/wiki/Precision_and_recall), [lift](<https://en.wikipedia.org/wiki/Lift_(data_mining)>), and so on.

- **Deploy**.

## Libraries

For me, **Python** is very strong for text. The syntax is easy to learn, and there are many libraries and algorithms for NLP and machine learning:

- **NLTK**: Natural Language Toolkit ([http://www.nltk.org](http://www.nltk.org/)).  
  [![](https://3.bp.blogspot.com/-_i6Le_EX3oU/WX_10OCZ9lI/AAAAAAAAmV8/X7JDtZf83DknCJbJrqdhbx1fXXzz0W8LgCK4BGAYYCw/s1600/tree.gif)](https://3.bp.blogspot.com/-_i6Le_EX3oU/WX_10OCZ9lI/AAAAAAAAmV8/X7JDtZf83DknCJbJrqdhbx1fXXzz0W8LgCK4BGAYYCw/s1600/tree.gif)
- **SciPy**: Python-based ecosystem of open-source software for mathematics, science, and engineering ([https://www.scipy.org](https://www.scipy.org/)).  
  [![](https://4.bp.blogspot.com/-npda8VcLpTI/WX_2G0kAGzI/AAAAAAAAmWA/Pe52hgx3SBsD1rti-bnyVUPvSZcOjODJgCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-08-01%2B10-31-24.png)](https://4.bp.blogspot.com/-npda8VcLpTI/WX_2G0kAGzI/AAAAAAAAmWA/Pe52hgx3SBsD1rti-bnyVUPvSZcOjODJgCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-08-01%2B10-31-24.png)
- **scikit-learn**: Machine Learning in Python ([http://scikit-learn.org/stable/](http://scikit-learn.org/stable/))  
  [![](https://1.bp.blogspot.com/-Qkv-KaOtQQI/WX_2lTj6E-I/AAAAAAAAmWI/VC7hvM9GlDYkFQaM8SnrqBc15phe8Sf0QCK4BGAYYCw/s320/scikit-learn-logo.png)](https://1.bp.blogspot.com/-Qkv-KaOtQQI/WX_2lTj6E-I/AAAAAAAAmWI/VC7hvM9GlDYkFQaM8SnrqBc15phe8Sf0QCK4BGAYYCw/s1600/scikit-learn-logo.png)
- **Gensim**: Topic modeling for humans ([https://radimrehurek.com/gensim/](https://radimrehurek.com/gensim/))  
  [![](https://3.bp.blogspot.com/-Ted-CgUTbdQ/WX_2vm3DpqI/AAAAAAAAmWQ/9nQo0VipCloBhbHiiYI7CjtrzU33Hof2gCK4BGAYYCw/s320/article_4_19_fig_1.jpg)](https://3.bp.blogspot.com/-Ted-CgUTbdQ/WX_2vm3DpqI/AAAAAAAAmWQ/9nQo0VipCloBhbHiiYI7CjtrzU33Hof2gCK4BGAYYCw/s1600/article_4_19_fig_1.jpg)  
  (image: [https://ischool.syr.edu/infospace/2013/04/23/what-is-text-mining](https://ischool.syr.edu/infospace/2013/04/23/what-is-text-mining))
- **Matplotlib**: a Python 2D plotting library ([https://matplotlib.org](https://matplotlib.org/)).  
  [![](https://1.bp.blogspot.com/-FeOpj0O-4FE/WX_3Ja-k5kI/AAAAAAAAmWY/tSnGHC-VyKIa8XtmFezAyEQ21pTLbLuFgCLcBGAs/s400/Screenshot%2Bfrom%2B2017-08-01%2B10-35-53.png)](https://1.bp.blogspot.com/-FeOpj0O-4FE/WX_3Ja-k5kI/AAAAAAAAmWY/tSnGHC-VyKIa8XtmFezAyEQ21pTLbLuFgCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-08-01%2B10-35-53.png)

On Python, use **[Jupyter Notebook](http://jupyter.org/)** so you can code and visualize more easily. All of the libraries above install easily with **pip**.

## Example: classify text by category

In the notebook below, the [data](https://github.com/duyet/demo-text-classification/blob/master/data/newtrain.csv) is a short piece of text split into 7 different categories:

![](https://1.bp.blogspot.com/-Y7MMOQSN-Hc/WZ6387WQQLI/AAAAAAAAmuk/jGhk-DLhSqwQH97Uqjvwby-lZZxPKACowCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-08-24%2B18-24-45.png)

I use **TF-IDF** to turn the text into a vector, and **SVM** ([http://scikit-learn.org/stable/modules/svm.html](http://scikit-learn.org/stable/modules/svm.html)) from **sklearn** to classify.  
Source: [https://github.com/duyet/demo-text-classification/blob/master/classification-with-tfidf-svm.ipynb](https://github.com/duyet/demo-text-classification/blob/master/classification-with-tfidf-svm.ipynb)

<script src="https://gist.github.com/duyet/7c4cee01ecde476e246c6dfe55822fcb.js"></script>
