---
title: "NLP: Tale of Kieu Word2vec"
description: "Explore Word2vec through Nguyen Du's Tale of Kieu. A detailed look at word embeddings, handling Vietnamese with n-grams, and training a model with Gensim in Python. The post covers distributed representation, PCA visualization, and a few interesting semantic relationships between words in a classic of Vietnamese literature."
---

In recent projects I have been doing a lot of Word2vec. It looks useful for putting a word into a vector space (word embedding). A bit more on Word2vec: Google's W2V research also found that the vectors capture semantics and syntax, to some degree. The classic problem **King + Man - Woman = ?** looks like this:

![](https://1.bp.blogspot.com/-O7tdQkuYZ4U/WPOFQVmaFaI/AAAAAAAAkmE/B_LuJ3fxknYsAekzZCy5uOLez3znOiV9wCK4B/s1600/word2vectors.gif)

I use **word2vec** on the [Tale of Kieu](https://en.wikipedia.org/wiki/The_Tale_of_Kieu) (Nguyen Du). It is not a large dataset, but maybe it will turn up some "hidden" link between Kieu and Ma Giam Sinh. And does the word **"Tài"** really go with the word **"Tai"**, the way Nguyen Du wrote?

## What is a word vector?

A short intro to word vectors. At the base, it is just a weight vector that stands for one word, with a fixed number of dimensions.

For example, 1-of-N (a one-hot vector) encodes the words in a dictionary as a vector of length N (the total number of words in the dictionary). Suppose our dictionary has only 5 words: **King, Queen, Man, Woman, and Child**. We can represent the word "Queen" like this:

[![](https://3.bp.blogspot.com/-avTgyW5ipsM/WPOGd7GiNMI/AAAAAAAAkmQ/zMVG_NJ-YOQGs3C4EYlaOt7Dqi-iw4l0wCK4B/s1600/word2vec-one-hot.png)](https://3.bp.blogspot.com/-avTgyW5ipsM/WPOGd7GiNMI/AAAAAAAAkmQ/zMVG_NJ-YOQGs3C4EYlaOt7Dqi-iw4l0wCK4B/s1600/word2vec-one-hot.png)
Image: blog.acolyer.org

The downside of this representation is that comparing words does not give you much beyond equality. Words with more meaning are not emphasized.

## Word2vec

Word2vec, by contrast, represents each word as a distribution of relations to the other words (distributed representation). Each word is a vector whose elements are how this word relates to the other words in the dictionary.

![](https://1.bp.blogspot.com/--U7neeCnIts/WPOG-XnmKYI/AAAAAAAAkmY/w12ZS3LLLqgmNFELDYBMaSnKH-zBa4sQgCK4B/s1600/word2vec-distributed-representation.png)
Image: blog.acolyer.org

With that representation, people found that the vectors carry both syntax and semantics, to some degree, so a computer can use them.

For example:

- x(apple) – x(apples) ≈ x(car) – x(cars)
- x(family) – x(families) ≈ x(car) – x(cars)

**x(apple)** is the **vector** of the word **_apple_**, and so on.

![](https://4.bp.blogspot.com/-bAC2VBATSGE/WPOIKvgs-bI/AAAAAAAAkms/Z-JN1kYsAycl8sqXcNUdnh1aAzXZYzzFACK4B/s1600/word2vec-dr-fig-2.png)
Image: blog.acolyer.org

You can read more about Word2vec **[in this post](https://blog.acolyer.org/2016/04/21/the-amazing-power-of-word-vectors/)**.

## Prepare the dataset and preprocess

I searched for the full Tale of Kieu on Google and saved it as **truyen_kieu_data.txt**. Then I started preprocessing.

### 1. Load every line into a Pandas data frame

<script src="https://gist.github.com/duyet/d7ef8efb03a7e79b61368da3f9a961e8.js"></script>

### 2. Process each line: drop line numbers, drop ellipses, commas, &nbsp;..., extra marks.

<script src="https://gist.github.com/duyet/bb84042ca6da9b59a32bab7f19bbf8a9.js"></script>

## Split words with n-grams

To go fast, instead of a Vietnamese tokenizer, I use unigrams (1-gram) and bigrams (2-gram) to split words.

To make it concrete, a bigram splits the sentence below into:

```python
list(ngrams("Trăm năm trong cõi người ta".split(), 2))
> ["Trăm năm", "năm trong", "trong cõi", "cõi người", "người ta"]
```

Some bigrams mean nothing, like _"năm trong", "trong cõi"_. Word2vec has a `min_count` parameter. Words that appear fewer than n times are dropped, because they do not mean anything in Vietnamese.

<script src="https://gist.github.com/duyet/ee5348c6d449bc90073a827a42d02571.js"></script>

## Combine the data and word2vec with Gensim in Python

Here is the fun part: query, and find words that sit near each other.

```python
model.wv.similar_by_word("thúy kiều")

# [('thâm', 0.9992734789848328),
#  ('bụi', 0.9992575645446777),
#  ('lẽ', 0.9992456436157227),
#  ('bắt', 0.9992380142211914),
#  ('ví', 0.9992336630821228),
#  ('vẻ', 0.9992306232452393),
#  ('sắc', 0.999223530292511),
#  ('dao', 0.9992178678512573),
#  ('phen', 0.9992178082466125),
#  ('hơn', 0.999215841293335)]
```

\=> "**Thâm**". Nguyen Du was being subtle when he hinted at **Thuy Kieu** :))

```python
model.wv.similar_by_word("tài")

# [('thiên', 0.9996418356895447),
#  ('dao', 0.9996212124824524),
#  ('bể', 0.9995993375778198),
#  ('muôn', 0.9995784163475037),
#  ('xuôi', 0.9995668530464172),
#  ('00', 0.9995592832565308),
#  ('nát', 0.9995554685592651),
#  ('danh', 0.9995527267456055),
#  ('họa', 0.9995507597923279),
#  ('chờ', 0.9995506405830383)]
```

```python
model.wv.similar_by_word("tình")

# [('phụ', 0.9994543790817261),
#  ('âu', 0.999447226524353),
#  ('nhiêu', 0.9994118809700012),
#  ('50', 0.9994039535522461),
#  ('40', 0.9994016885757446),
#  ('cam', 0.9993953108787537),
#  ('quá', 0.9993941783905029),
#  ('động', 0.9993934631347656),
#  ('này đã', 0.999393105506897),
#  ('nhân', 0.9993886947631836)]
```

\=> If **love** does not **betray**, how can you call it love

```python
model.wv.similar_by_word("đời")

# [('nợ', 0.9996878504753113),
#  ('thì cũng', 0.9996579885482788),
#  ('này đã', 0.9996303915977478),
#  ('miệng', 0.9996291995048523),
#  ('bình', 0.999627947807312),
#  ('lối', 0.999624490737915),
#  ('khéo', 0.9996232986450195),
#  ('cũng là', 0.999621570110321),
#  ('kia', 0.9996169209480286),
#  ('nhỏ', 0.9996155500411987)]
```

**Life** is one big **debt** :D

### 5\. PCA and visualization

PCA reduces the word vector from 100 dimensions to 2, so it can be drawn in a 2D space.

<script src="https://gist.github.com/duyet/94776c9c4aeb7a18950e6deb799950ee.js"></script>

## Closing

Word2vec is accurate when the corpus is really large. The example above is really for fun, and to understand a bit more about NLP with Word2vec. If you are interested, you can build Word2vec models on Vietnamese data. With a proper tokenizer and preprocessing, word2vec is very useful.

### The main points

**Word2vec basics:**
- 🔤 **One-hot encoding** (1-of-N): a simple representation, but it does not capture semantic relationships
- 🌐 **Distributed representation**: Word2vec represents a word as a distribution of relations to other words
- 📊 A vector representation lets the computer understand syntax and semantics to some degree

**Vietnamese text tricks:**
- Use **unigrams (1-gram)** and **bigrams (2-gram)** for fast tokenization
- The `min_count` parameter drops words that appear rarely (such as "năm trong", "trong cõi")
- Preprocessing: drop line numbers, special characters, and extra punctuation

**Tools and libraries:**
- 🐍 **Pandas** - load and process data
- 📚 **NLTK ngrams** - split words with n-grams
- 🔧 **Gensim** - train the word2vec model
- 📉 **PCA** - reduce dimensions for visualization

**A few interesting finds from the Tale of Kieu:**
```
"thúy kiều" → "thâm" (Subtle!)
"tài" → "thiên", "dao", "bể" (Talent as high as sky and sea)
"tình" → "phụ" (If love does not betray, how can you call it love)
"đời" → "nợ" (Life is one big debt)
```

**Limits and how to do better:**
- ⚠️ A small dataset (only the Tale of Kieu) → the result is more entertainment than reality
- 💡 To be more accurate you need:
  - A much larger corpus (Vietnamese Wikipedia, news, books, and so on)
  - A proper Vietnamese tokenizer (VnCoreNLP, underthesea, pyvi)
  - Fine-tuned hyperparameters (vector_size, window, min_count, and so on)
  - A longer training run, with more epochs

**Practical uses:**
- 📝 Sentiment analysis
- 🔍 Information retrieval and search
- 🤖 Chatbots and virtual assistants
- 📖 Document classification
- 🔄 Machine translation
- ✍️ Text generation

More reading:

- Tale of Kieu Word2vec on Github: [https://github.com/duyet/truyenkieu-word2vec](https://github.com/duyet/truyenkieu-word2vec)
- [The amazing power of word vectors](https://blog.acolyer.org/2016/04/21/the-amazing-power-of-word-vectors/)
- [Efficient Estimation of Word Representations in Vector Space](https://arxiv.org/pdf/1301.3781.pdf) – Mikolov et al. 2013
- [Distributed Representations of Words and Phrases and their Compositionality](https://papers.nips.cc/paper/5021-distributed-representations-of-words-and-phrases-and-their-compositionality.pdf) – Mikolov et al. 2013
- [Vietnamese NLP Toolkit - underthesea](https://github.com/undertheseanlp/underthesea)
- [VnCoreNLP](https://github.com/vncorenlp/VnCoreNLP)
