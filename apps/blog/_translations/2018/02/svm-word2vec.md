---
title: SVM Classification with Word2vec
description: "In this series I use SVM to classify sentiment in text, combined with Word2vec to represent the text as vectors."
---

In this series I use SVM to classify sentiment in text, combined with Word2vec to represent the text as vectors.

I start from a set of texts that already have labels. Each sentence is turned into a vector with Word2vec ([see Kieu2vec again](https://blog.duyet.net/2017/04/nlp-truyen-kieu-word2vec.html)). The picture below shows it:

![](https://1.bp.blogspot.com/-1c0fyuos0NM/WpKQLj0AcCI/AAAAAAAAqn8/1z5hCc1pfmYWZVbSiveudFpVxaUel6sMACLcBGAs/s1600/SVM%2Bwith%2BWord2vec%2B%2528Figure%2529.png)

The steps:

1. Turn each sentence into a vector:
   - Tokenize each sentence. (E.g. `"Duyệt đẹp trai quá"` ==> [ `"Duyệt"`, `"đẹp"`, `"trai"`, `"quá"` ]
   - Drop stopwords (e.g. [ `"Duyệt"`, `"đẹp"`, `"trai"`, `"quá"` ] ==> [ `"Duyệt"`, `"đẹp"`, `"trai"` ]
   - Use a Word2vec model (retrained) to turn each word into a vector:

   ```
   "đẹp" => [0.1123, 0.234, 0.256, 0.001, ...]
   "train" => [0.542, 0.124, 0.232, 0.124, ...]
   ```

   These vectors have a fixed dimension, and they all match (it depends on the word2vec model).
   - Add (or average) the word vectors in a sentence, and you get the sentence vector. This is simple and only works for short sentences (like a tweet). For longer sentences this representation is no longer accurate. For large, long documents, [use Doc2vec](https://blog.duyet.net/2017/10/doc2vec-trong-sentiment-analysis.html) instead.

   ```
   vec([ "Duyệt", "đẹp", "trai" ]) = [0.1123, 0.234, 0.256, 0.001, ...] + [0.542, 0.124, 0.232, 0.124, ...] + ...
   = [0.3421, 0.724, 0.242, 0.364, ...]
   ```

2. Train the SVM model
3. Test accuracy

The sentences from step 1 go through the model and you get a classifier:

[![](https://2.bp.blogspot.com/-SlTjMAtF-zk/WpKQIWEFIdI/AAAAAAAAqn4/Y4VQ88EW78IRq4d2YEGUG8iYBo9gt20WwCEwYBhgL/s1600/2%2B-%2BTrain%2Bmodel.png)](https://2.bp.blogspot.com/-SlTjMAtF-zk/WpKQIWEFIdI/AAAAAAAAqn4/Y4VQ88EW78IRq4d2YEGUG8iYBo9gt20WwCEwYBhgL/s1600/2%2B-%2BTrain%2Bmodel.png)

From this model you can get the sentiment of other text vectors. Accuracy depends on many things (how many training texts, the parameters, and so on). You can measure it with the usual metrics, by running a test set (labels already known) through the model.

[![](https://1.bp.blogspot.com/-og76KxK6M_4/WpKQi0bPPTI/AAAAAAAAqoA/Q6lBVXaCnSoIsySwxdNPyxIO8MUPVosRACLcBGAs/s1600/3_model_using.png)](https://1.bp.blogspot.com/-og76KxK6M_4/WpKQi0bPPTI/AAAAAAAAqoA/Q6lBVXaCnSoIsySwxdNPyxIO8MUPVosRACLcBGAs/s1600/3_model_using.png)

These are also the basic steps every machine learning and NLP algorithm follows.
I will update the source code and the step-by-step results in another post.
