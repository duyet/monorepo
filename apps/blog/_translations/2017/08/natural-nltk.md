---
title: "natural: NLTK for Javascript"
description: "NaturalJS is often compared to NLTK for Node. natural has a lot of natural language features: tokenizing, stemming, classification, phonetics, tf-idf, WordNet, string similarity, and more."
---

"[Natural](https://github.com/NaturalNode/natural)" is often compared to NLTK for Node. [natural](https://github.com/NaturalNode/natural) has a lot of natural language features: tokenizing, stemming, classification, phonetics, tf-idf, WordNet, string similarity, and more.

If you like both NLP and Javascript/Node, this is an interesting library to try.

[![](https://4.bp.blogspot.com/-7UyZjfbL--g/WYadFDYvEfI/AAAAAAAAmc4/x-jU5zgVZz8BsBM5VP5zkZA5Y8c79XIBQCK4BGAYYCw/s640/nlp_js.png)](https://4.bp.blogspot.com/-7UyZjfbL--g/WYadFDYvEfI/AAAAAAAAmc4/x-jU5zgVZz8BsBM5VP5zkZA5Y8c79XIBQCK4BGAYYCw/s1600/nlp_js.png)

Github: [https://github.com/NaturalNode/natural](https://github.com/NaturalNode/natural)

## Install

Install the package with npm

```
npm install natural
```

I will show a few natural language tasks that natural can do.

## Tokenizers

Word, Regexp, and [Treebank tokenizers](http://www.cis.upenn.edu/~treebank/tokenization.html)

```
var natural = require('natural');
var tokenizer = new natural.WordTokenizer();
console.log(tokenizer.tokenize("your dog has fleas."));
// [ 'your', 'dog', 'has', 'fleas' ]

tokenizer = new natural.TreebankWordTokenizer();
console.log(tokenizer.tokenize("my dog hasn't any fleas."));
// [ 'my', 'dog', 'has', 'n\'t', 'any', 'fleas', '.' ]

tokenizer = new natural.RegexpTokenizer({pattern: /\-/});
console.log(tokenizer.tokenize("flea-dog"));
// [ 'flea', 'dog' ]

tokenizer = new natural.WordPunctTokenizer();
console.log(tokenizer.tokenize("my dog hasn't any fleas."));
// [ 'my',  'dog',  'hasn',  '\'',  't',  'any',  'fleas',  '.' ]
```

## String Distance

Natural uses the [Jaro–Winkler](http://en.wikipedia.org/wiki/Jaro%E2%80%93Winkler_distance) algorithm, Levenshtein, and Dice's coefficient to measure the distance between two strings.

```
var natural = require('natural');

// JaroWinklerDistance (0 = not at all, 1 = exact match)
console.log(natural.JaroWinklerDistance("dixon","dicksonx")) // -> 0.7466666666666666
console.log(natural.JaroWinklerDistance('not', 'same')); // -> 0

console.log(natural.LevenshteinDistance("ones","onez")); // -> 1
console.log(natural.LevenshteinDistance('one', 'one')); // -> 0
```

## Classifiers

To classify text, natural supports two algorithms: [Naive Bayes](http://en.wikipedia.org/wiki/Naive_Bayes_classifier) and [logistic regression](http://en.wikipedia.org/wiki/Logistic_regression). The example below uses BayesClassifier.

```
var natural = require('natural');
var classifier = new natural.BayesClassifier();
```

Train on data:

```
classifier.addDocument('i am long qqqq', 'buy');
classifier.addDocument('buy the q\'s', 'buy');
classifier.addDocument('short gold', 'sell');
classifier.addDocument('sell gold', 'sell');

classifier.train();
```

Classify a new piece of text:

```
console.log(classifier.classify('i am short silver')); // sell
console.log(classifier.classify('i am long copper')); // buy
```

## N-Grams

```
var NGrams = natural.NGrams;
```

### bigrams

```
console.log(NGrams.bigrams('some words here'));
console.log(NGrams.bigrams(['some',  'words',  'here']));
```

Both snippets above print `[ [ 'some', 'words' ], [ 'words', 'here' ] ]`

### trigrams

```
console.log(NGrams.trigrams('some other words here'));
console.log(NGrams.trigrams(['some',  'other', 'words',  'here']));
```

Both snippets above print `[ [ 'some', 'other', 'words' ], [ 'other', 'words', 'here' ] ]`

## Closing

[natural](https://github.com/NaturalNode/natural) has quite a few more features and algorithms for natural language. If you like Javascript and NLP the way I do, and you do not want Python's NLTK, Natural is a pretty good and pretty interesting choice.
