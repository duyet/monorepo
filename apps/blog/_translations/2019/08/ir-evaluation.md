---
title: Evaluating an Information Retrieval System
description: "How to evaluate Information Retrieval systems, why evaluation is hard, and common metrics such as Precision/Accuracy, Recall, R-precision, F-measure, MAP, and more."
---

How to evaluate Information Retrieval systems, why evaluation is hard, and techniques such as Precision/Accuracy, Recall, R-precision, F-measure, MAP, and more.

---

### Information Retrieval

- Part 1: [Vector Space Model](/2019/08/ir-vector-space-model.html)
- **Part 2: Evaluating an Information Retrieval System**

---

Steps to evaluate an IR search system:

1. Build a Human Labeled Corpora (ground truth)
2. Score it with metrics
   - Precision & Recall
   - AUC
   - R-precision
   - F-Measure
   - Mean Average Precision (MAP)
   - Cumulative Gain (CG)

![How to evaluate the results that come back](/media/2019/ir-evaluation/IR-evaluate.png)

# 1. Why evaluation is hard

Evaluating an IR system is hard, because on the **relevance** side, from a human point of view:

- Subjective: whether a result fits is highly subjective.
- Situational: people judge the same result differently depending on the situation and the moment.
- Cognitive
- Dynamic: human judgment changes over time. It is one thing now and another thing later.

# 2. Human Labeled Corpora

**Human Labeled Corpora** (a dictionary labeled by experts) also goes by other names: Gold Standard, Ground truth, Benchmark. A Human Labeled Corpora set includes:

1. A corpus of documents (docs)
2. A set of queries $\{ q_1, q_2, ..., q_n \}$
3. For each query, a set of docs marked relevant to that query, labeled by hand by experts.

To stay objective, you want several different experts judging the same query.

![Human Labeled Corpora](/media/2019/ir-evaluation/Human-Labeled-Corpora.png)

# 3. Evaluation metrics

## a. Precision & Recall

Precision and Recall are two common metrics, especially in classifiers (binary classification), information retrieval, and so on.

- **Precision**: accuracy. For example, the search system returns 30 results, of which

$$
{\displaystyle {\text{precision}}={\frac {\{{\text{total correct results returned}}\}}{|\{{\text{total results returned}}\}|}}}
$$

- **Recall**: coverage

$$
{\displaystyle {\text{precision}}={\frac {\{{\text{total correct results returned}}\}}{|\{{\text{total correct results}}\}|}}}
$$

![Trade off](/media/2019/ir-evaluation/precision-recall.png)

Example. Search returns 30 pages, and 20 of them are correct. In the whole system there are actually 40 correct pages. Precision is 20/30 = 2/3. Recall is 20/40 = 1/2.

More reading:

- https://en.wikipedia.org/wiki/Precision_and_recall
- https://towardsdatascience.com/precision-vs-recall-386cf9f89488

A good system trades off Precision and Recall. In practice: _precision falls as recall rises_.

![Trade off](/media/2019/ir-evaluation/trade-off.png)

- You can raise recall by returning more docs.
- Recall is a non-increasing function
- A search system that returns every doc gets 100% recall

## b. AUC

To judge a system on the Precision/Recall tradeoff, use **AUC (Area under Curve)**: the area under the Recall-Precision curve.

How to draw the precision-recall curve:

- For one query, take the top **n** correct results. Each **n** gives a recall/precision pair.
- Change **n** and you get a sequence of **n** such pairs.
- Plot those pairs and you get a chart like this:

![precision-recall curve](/media/2019/ir-evaluation/precision-recall-curve.png)

Some points on the chart are jagged, as above. Use an interpolated curve and connect the points like the red line below: $P(r) = \text{max}_{r' > r} P(r')$

![precision-recall curve](/media/2019/ir-evaluation/precision-recall-curve-interpolated.png)

**11-point interpolated average precision**: average precision at 11 points.

![precision-recall curve](/media/2019/ir-evaluation/11-point-precision-recall.png)

Compute the area under the precision-recall curve. A larger area is a better result.

## c. R-precision

Precision at the **R-th** position, where the query has **R** relevant answers.

![R-precision](/media/2019/ir-evaluation/R-precision.png)

## d. F-Measure

F-Measure (the $F_1$ score) combines Precision and Recall. The traditional F-Measure is the [harmonic mean](https://en.wikipedia.org/wiki/Harmonic_mean#Harmonic_mean_of_two_numbers) of precision and recall.

$$
{\displaystyle F_{1}=\left({\frac {2}{\mathrm {recall} ^{-1}+\mathrm {precision} ^{-1}}}\right)=2\cdot {\frac {\mathrm {precision} \cdot \mathrm {recall} }{\mathrm {precision} +\mathrm {recall} }}}.
$$

Mathematically, a high F-measure needs both Precision and Recall to be high.

## e. E-Measure (parameterized F Measure)

Still F-measure, with an extra parameter, because sometimes Precision matters more, or the other way around.

$$
F_\beta = \frac{(1 + \beta^2) \cdot (\mathrm{precision} \cdot \mathrm{recall})}{(\beta^2 \cdot \mathrm{precision} + \mathrm{recall})}\,
$$

$\beta$ then sets the weight between precision and recall:

- $\beta$ = 1: precision and recall are weighted equally (E=F).
- $\beta$ > 1: recall is weighted higher.
- $\beta$ < 1: precision is weighted higher.

## f. MAP (Mean Average Precision)

A metric that aggregates results across many queries. It is used a lot. **MAP** also carries **precision and recall**, and it accounts for how important _result rank_ is.

- **Average Precision**: the average of precision at each point where a correct result is returned.
- **Mean Average Precision**: the average of those Average Precision scores over a set of queries.

# References

- [Introduction to Information Retrieval - Stanford NLP Group](https://nlp.stanford.edu/IR-book/)
- https://www.cl.cam.ac.uk/teaching/1415/InfoRtrv/lecture5.pdf

_Many slides in this post are adapted from Prof. Joydeep Ghosh (UT ECE) who in turn adapted them from Prof. Dik Lee (Univ. of Science and Tech, Hong Kong)_
