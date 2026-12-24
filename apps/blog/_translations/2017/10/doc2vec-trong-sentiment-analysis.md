---
title: Doc2vec in Sentiment Analysis
description: "With Doc2vec, besides a word, you can also represent sentences and even a whole document. You can turn a whole document into a vector with a fixed, small dimension, then run any basic classification algorithm on those vectors."
---

The success of **Word2vec** has been shown in a lot of NLP work.

A reminder on Word2vec. It takes a corpus, runs it through a neural network, and represents words as vectors. The vectors keep semantic properties. Words with similar meaning sit near each other in the vector space. In NLP this is one method of word embedding. Word2vec is used very widely now.

**Doc2vec**, besides a word, can also represent sentences and even a whole document. You can turn a whole document into a vector with a fixed, small dimension, then run any basic classification algorithm on those vectors.

[![](https://2.bp.blogspot.com/-IpnvLkBHx74/WdnUJ5r3q_I/AAAAAAAAnxI/Cz9B_YQo6tcu0YwOffsQQWmcfjH_mRulwCK4BGAYYCw/s1600/pv_dm.png)](https://2.bp.blogspot.com/-IpnvLkBHx74/WdnUJ5r3q_I/AAAAAAAAnxI/Cz9B_YQo6tcu0YwOffsQQWmcfjH_mRulwCK4BGAYYCw/s1600/pv_dm.png)
Image: https://arxiv.org/pdf/1405.4053.pdf

In this post I introduce the basic concept, so you can picture how to use **Doc2vec in Sentiment Analysis**.

**[Read this post as a notebook.](https://github.com/duyet/doc2vec-sentiment/blob/master/Doc2vec%20Sentiment%20Analysis.ipynb)**

## Doc2vec

**Doc2vec** was introduced by _Quoc Le_ and *Mikolov* ([https://arxiv.org/abs/1405.4053](https://arxiv.org/abs/1405.4053)). Like Word2vec, it has two main models: **DBOW** and **DM**.

- **DBOW** (distributed bag of words): this model simply ignores word order. It trains faster, and it does not use local context or neighbors. The model inserts one extra "word", the ParagraphID. That ParagraphID stands for the document being trained. After training, you can treat the ParagraphID vectors as the embedded vectors of the documents. The paper draws it like this:

  [![](https://3.bp.blogspot.com/-wai3jZmknIY/WdnLxUFOpTI/AAAAAAAAnwc/UfNbC3B1KPw6GxhjIaigYMLnkgyQYAS6QCK4BGAYYCw/s1600/doc2vec_dbow%2B%25281%2529.jpg)](https://3.bp.blogspot.com/-wai3jZmknIY/WdnLxUFOpTI/AAAAAAAAnwc/UfNbC3B1KPw6GxhjIaigYMLnkgyQYAS6QCK4BGAYYCw/s1600/doc2vec_dbow%2B%25281%2529.jpg)

- **DM** (distributed memory): treat a paragraph as a word, then concatenate that word onto the set of words in the sentence. During training, both the paragraph vector and the word vectors are updated.

  [![](https://1.bp.blogspot.com/--QeiWTR1UXw/WdnL4u33MoI/AAAAAAAAnwk/_HANkz23v5cgj6gyxWXSQI2X21E7Hc35ACK4BGAYYCw/s1600/doc2vec_dm.jpg)](https://1.bp.blogspot.com/--QeiWTR1UXw/WdnL4u33MoI/AAAAAAAAnwk/_HANkz23v5cgj6gyxWXSQI2X21E7Hc35ACK4BGAYYCw/s1600/doc2vec_dm.jpg)

**In short:** treat the document as a word. The docID/paragraphID is represented as 1-hot, then embedded into the vector space.

## Setup

### Modules

I use **gensim**. Gensim implements both **Word2vec** and **Doc2vec**, and the docs are easy to read. I also use **numpy** to work with arrays, and **sklearn** for the classification algorithms.

```python
%matplotlib inline

# gensim modules
from gensim import utils
from gensim.models.doc2vec import LabeledSentence
from gensim.models import Doc2Vec

# numpy
import numpy as np

# classifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.metrics import confusion_matrix
from sklearn.metrics import accuracy_score

# random, itertools, matplotlib
import random
import itertools
import matplotlib.pyplot as plt
```

### Data

I have datasets for training, split into training and testing:

- _test-neg.txt:_ 12500 negative movie reviews from the test data
- _test-pos.txt_: 12500 positive movie reviews from the test data
- _train-neg.txt_: 12500 negative movie reviews from the training data
- _train-pos.txt_: 12500 positive movie reviews from the training data

Download the dataset here: **[Github](https://github.com/duyet/doc2vec-sentiment)**

In each data file, one document per line:

```
once again mr costner has dragged out a movie for far longer than necessary aside from the terrific sea rescue sequences of...
this is an example of why the majority of action films are the same generic and boring there s really nothing worth watching...
this film grate at the teeth and i m still wondering what the heck bill paxton was doing in this film and why the heck does...
```

### Feed data into Doc2vec

Gensim's Doc2vec takes a **LabeledSentence** object: a set of words plus a label (the paragraph id), formatted like this:

```py
[['word1', 'word2', 'word3', 'lastword'], ['label1']]
```

I write a **LabeledLineSentence** class to read the **txt** data and yield a **LabeledSentence** that **gensim** understands.

```py
class LabeledLineSentence(object):
    def __init__(self, sources):
        self.sources = sources

        flipped = {}

        # make sure that keys are unique
        for key, value in sources.items():
            if value not in flipped:
                flipped[value] = [key]
            else:
                raise Exception('Non-unique prefix encountered')

    def __iter__(self):
        for source, prefix in self.sources.items():
            with utils.smart_open(source) as fin:
                for item_no, line in enumerate(fin):
                    yield LabeledSentence(utils.to_unicode(line).split(), [prefix + '_%s' % item_no])

    def to_array(self):
        self.sentences = []
        for source, prefix in self.sources.items():
            with utils.smart_open(source) as fin:
                for item_no, line in enumerate(fin):
                    self.sentences.append(LabeledSentence(utils.to_unicode(line).split(), [prefix + '_%s' % item_no]))
        return self.sentences

    def sentences_perm(self):
        shuffled = list(self.sentences)
        random.shuffle(shuffled)
        return shuffled
```

OK, now feed the data files into **LabeledLineSentence**. **LabeledLineSentence** takes a dict. The key is the filename, the value is the **prefix** of the sentences in that document.

```py
sources = {
    'data/test-neg.txt':'TEST_NEG',
    'data/test-pos.txt':'TEST_POS',
    'data/train-neg.txt':'TRAIN_NEG',
    'data/train-pos.txt':'TRAIN_POS',
    'data/train-unsup.txt':'TRAIN_UNS'
}

sentences = LabeledLineSentence(sources)
```

## Model

### Building the Vocabulary Table

First, **Doc2vec** requires a vocabulary table: a set of every word, with duplicates filtered out, plus a few statistics. The parameters:

- _min_count_: drop every word from the dictionary that appears fewer times than min_count.
- _window_: the maximum distance between the current word and the predicted word. Same idea as window in the Skip-gram model.
- _size_: the dimension of the embedded vector. Often 100-400 works best.
- _workers_: number of worker threads (set it to the number of cores on the machine).

```py
model = Doc2Vec(min_count=1, window=10, size=100, sample=1e-4, negative=5, workers=7)
model.build_vocab(sentences.to_array())
```

### Training Doc2Vec

I train the model for **10 epochs**. If you have time, pick 20 or 50 epochs. Each epoch is one pass over the whole dataset.

This part can take a long time, depending on your machine.

```py
model.train(sentences.sentences_perm(), total_examples=model.corpus_count, epochs=10)
```

### Inspecting the Model

After training we have word vectors and document vectors. Find the similarity of a word (by cosine distance).

```py
>>> model.most_similar('good')

[(u'great', 0.7514600157737732),
 (u'decent', 0.7394523620605469),
 (u'bad', 0.6599287986755371),
 (u'nice', 0.6548842191696167),
 (u'solid', 0.6304105520248413),
 (u'fine', 0.6300679445266724),
 (u'excellent', 0.619133710861206),
 (u'terrific', 0.5940879583358765),
 (u'fantastic', 0.5322197675704956),
 (u'poor', 0.5300629734992981)]
```

The vector of one document in the negative reviews:

```py
>>> model.docvecs['TRAIN_NEG_0']

array([ -1.01556428e-01,  -3.56465846e-01,   3.44622403e-01,
         8.42040837e-01,   3.27622980e-01,  -1.11577833e+00,
        -2.24954560e-01,  -5.04830778e-01,  -1.88524842e-01,
         1.36966994e-02,  -1.20956969e+00,  -1.48627579e-01,
        -9.34836924e-01,  -1.52438581e-01,   2.31746025e-03,
         4.67331141e-01,   2.05392256e-01,   3.45028825e-02,
         1.80151880e-01,  -5.39694607e-01,  -6.49884492e-02,
         1.35365915e+00,  -5.30167639e-01,   5.87864697e-01,
         7.33038425e-01,   8.35742176e-01,   7.98877537e-01,
         2.99303561e-01,   2.93371022e-01,  -2.80979633e-01,
         5.45228899e-01,   7.07931161e-01,  -6.89087927e-01,
         4.84656468e-02,  -5.57627855e-03,   7.30554581e-01,
        -5.21582305e-01,   1.05067813e+00,  -3.70394111e-01,
         2.97508329e-01,   4.00131464e-01,  -6.46517992e-01,
         1.84185669e-01,   3.36585194e-01,  -1.15013385e+00,
         5.34893453e-01,   1.59992184e-02,  -2.28792682e-01,
         6.48893565e-02,   3.11440937e-02,   6.16704404e-01,
        -6.95472300e-01,   3.94805223e-02,   2.85410255e-01,
        -9.06684458e-01,  -1.28736183e-01,  -1.12453914e+00,
         6.06737316e-01,   2.80621439e-01,  -9.90474075e-02,
        -4.19577152e-01,   2.71253318e-01,  -3.55639100e-01,
        -3.38494778e-01,   1.36651471e-01,  -9.72368240e-01,
        -8.00259411e-01,  -3.47543478e-01,   4.80288565e-01,
        -9.50436354e-01,  -8.92068386e-01,   3.37435633e-01,
         6.15804553e-01,   6.83737099e-01,  -4.11141992e-01,
         1.23218540e-03,   2.87384093e-01,  -3.08767110e-01,
        -1.81789771e-01,   1.44422725e-01,  -3.68610471e-01,
        -2.94102520e-01,  -6.52851164e-01,  -3.40763658e-01,
         7.20147192e-01,  -8.44810545e-01,  -2.64881551e-01,
         1.91416308e-01,   5.62043667e-01,   9.71307516e-01,
         4.49034691e-01,  -3.56171519e-01,  -5.25792062e-01,
        -2.70297438e-01,   3.60254765e-01,   3.01170051e-01,
        -3.10191274e-01,  -8.09229612e-02,  -8.08758587e-02,
         8.15131485e-01], dtype=float32)
```

### Saving and Loading Models

Save it and reuse it

```py
model.save('./imdb.d2v')
```

When you need it, just load the model

```py
model = Doc2Vec.load('./imdb.d2v')
```

## Classifying Sentiments

From the document vectors above, we can train classifiers. First I extract these vectors from **Doc2vec**. Above we have **25000** training reviews (_12500 positive, 12500 negative_), so we have 25000 vectors.

I create two variables, **X_train** and **y_train**, to hold the vectors and the matching labels.

```py
X_train = np.zeros((25000, 100))
y_train = np.zeros(25000)

for i in range(12500):
    prefix_train_pos = 'TRAIN_POS_' + str(i)
    prefix_train_neg = 'TRAIN_NEG_' + str(i)
    X_train[i] = model.docvecs[prefix_train_pos]
    X_train[12500 + i] = model.docvecs[prefix_train_neg]
    y_train[i] = 1
    y_train[12500 + i] = 0
```

**X_train** is a list of vectors:

```py
>>> print X_train

[[ 0.07835239 -0.74710965  0.69579625 ...,  1.26008689 -0.20882945
   0.15453815]
 [-0.30765828 -1.3621341  -0.04978399 ...,  1.82920146  0.83890873
  -1.24059582]
 [ 0.43396333  0.55141008  1.10285032 ..., -0.00459967 -1.20170486
   0.24269094]
 ...,
 [-0.0061076   1.02311051  1.14070487 ...,  0.43794197 -1.44546068
   0.92352289]
 [-0.66359657 -0.14818916 -0.00780609 ..., -0.23638545  0.11614358
   0.30252352]
 [ 0.48667926  0.21486095 -0.06502845 ...,  0.73961246  0.17024654
   0.49861109]]
```

**y_train** is a list of the matching labels. _Label 1: positive, label 0: negative._

```python
>>> print y_train
[ 1.  1.  1. ...,  0.  0.  0.]
```

### Testing Vectors

Same idea for the test vectors

```py
X_test = np.zeros((25000, 100))
y_test = np.zeros(25000)

for i in range(12500):
    prefix_test_pos = 'TEST_POS_' + str(i)
    prefix_test_neg = 'TEST_NEG_' + str(i)
    X_test[i] = model.docvecs[prefix_test_pos]
    X_test[12500 + i] = model.docvecs[prefix_test_neg]
    y_test[i] = 1
    y_test[12500 + i] = 0
```

### Classification

From here you can use any classification algorithm. You can keep doing model selection until the result is as good as it gets. Here I use **Logistic Regression** and **SVM**.

```py
>>> classifier = LogisticRegression()
>>> classifier.fit(X_train, y_train)

LogisticRegression(C=1.0, class_weight=None, dual=False, fit_intercept=True,
          intercept_scaling=1, max_iter=100, multi_class='ovr', n_jobs=1,
          penalty='l2', random_state=None, solver='liblinear', tol=0.0001,
          verbose=0, warm_start=False)
```

Algorithm accuracy and the confusion matrix:

```py
def plot_confusion_matrix(cm, classes,
                          normalize=False,
                          title='Confusion matrix',
                          cmap=plt.cm.Blues):
    """
    See full source and example:
    http://scikit-learn.org/stable/auto_examples/model_selection/plot_confusion_matrix.html

    This function prints and plots the confusion matrix.
    Normalization can be applied by setting `normalize=True`.
    """
    plt.imshow(cm, interpolation='nearest', cmap=cmap)
    plt.title(title)
    plt.colorbar()
    tick_marks = np.arange(len(classes))
    plt.xticks(tick_marks, classes, rotation=45)
    plt.yticks(tick_marks, classes)

    if normalize:
        cm = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]
        print("Normalized confusion matrix")
    else:
        print('Confusion matrix, without normalization')

    thresh = cm.max() / 2.
    for i, j in itertools.product(range(cm.shape[0]), range(cm.shape[1])):
        plt.text(j, i, cm[i, j],
                 horizontalalignment="center",
                 color="white" if cm[i, j] > thresh else "black")

    plt.tight_layout()
    plt.ylabel('True label')
    plt.xlabel('Predicted label')

print 'Accuracy', classifier.score(X_test, y_test)
y_pred = classifier.predict(X_test)
cm = confusion_matrix(y_test, y_pred, labels=[0, 1])
plot_confusion_matrix(cm, classes=['neg', 'pos'])
```

_Accuracy 0.86376_

_Confusion matrix, without normalization_

[![](https://3.bp.blogspot.com/-xZEUdBCyrEI/WdnN-V4iInI/AAAAAAAAnww/OqQ3uBxMCV0Eg0XkvsN7f-q2hkMZTrUvQCK4BGAYYCw/s1600/confusion_matrix_LR.png)](https://3.bp.blogspot.com/-xZEUdBCyrEI/WdnN-V4iInI/AAAAAAAAnww/OqQ3uBxMCV0Eg0XkvsN7f-q2hkMZTrUvQCK4BGAYYCw/s1600/confusion_matrix_LR.png)

OK, we have **87% accuracy** for sentiment analysis with **Logistic Regression**.

Try SVM

```py
classifier = SVC()
classifier.fit(X_train, y_train)

print 'Accuracy', classifier.score(X_test, y_test)
y_pred = classifier.predict(X_test)
cm = confusion_matrix(y_test, y_pred, labels=[0, 1])
plot_confusion_matrix(cm, classes=['neg', 'pos'])
```

_Accuracy 0.86708_

_Confusion matrix, without normalization_

[![](https://4.bp.blogspot.com/-vMs52b_9gZk/WdnOJG1wjhI/AAAAAAAAnw4/H10XIqYo_sMpAGS0tGWThPZkT0pkEJLHQCK4BGAYYCw/s1600/confusion_matrix_SVM.png)](https://4.bp.blogspot.com/-vMs52b_9gZk/WdnOJG1wjhI/AAAAAAAAnw4/H10XIqYo_sMpAGS0tGWThPZkT0pkEJLHQCK4BGAYYCw/s1600/confusion_matrix_SVM.png)

SVM gives a similar result, still pretty good at **~ 86%**

## **Closing**

In this post I:

- Introduced the basic idea of Doc2vec.
- Showed how to use Gensim to vectorize a document, then use Logistic Regression and SVM to classify, with high accuracy.

References:

- Notebook and data for this post: **[https://github.com/duyet/doc2vec-sentiment](https://github.com/duyet/doc2vec-sentiment)**
- Doc2vec tuts: **[https://rare-technologies.com/doc2vec-tutorial/](https://rare-technologies.com/doc2vec-tutorial/)**
- **[https://github.com/linanqiu/word2vec-sentiments](https://github.com/linanqiu/word2vec-sentiments)**
