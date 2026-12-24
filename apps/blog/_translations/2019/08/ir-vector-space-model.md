---
title: Information Retrieval - Vector Space Model
description: "An information retrieval (IR) system looks up material (usually text documents) from a naturally unstructured source (usually text) that holds some information, drawn from a large collection. One common technique in information retrieval is the Vector Space Model."
---

An information retrieval (IR) system looks up material (usually text documents) from a naturally unstructured source (usually text) that holds some information, drawn from a large collection.

**Information Retrieval**

- **Part 1**: **Vector Space Model**
- Part 2: [Evaluating an Information Retrieval System](/2019/08/ir-evaluation.html)

<figure>
	<blockquote>
		<p>Information retrieval (IR) is finding material (usually documents) of an unstructured nature (usually text) that satisfies an information need from within large collections (usually stored on computers).</p>
	</blockquote>
</figure>

IR is about how you organize, present, store, and search. Different data types need different methods. The obvious examples are search engines.

In these IR posts I mostly talk about how to organize documents and how to rank them when you search with a query. One common technique in information retrieval is the **Vector Space Model**.

Architecture of an IR system

<figure>
  <img src="/media/2019/ir-vector-space-model/IR-infra.png" />
  <figcaption>Source: https://www.cl.cam.ac.uk/teaching/1415/InfoRtrv/lecture5.pdf</figcaption>
</figure>

## Notation

A few symbols:

- Query $q = t_1 ... t_m$
- Documents $d = d_{i_1}, d_{i_2}, ..., t_{i_n}$
- Collection $C = \{d_1, ..., d_k\}$
- $Rel(q, d)$: relevance between $d$ and $q$
- $Rep(d)$: a function that represents document $d$
- $Rep(q)$: a function that represents query $q$

## 1. The idea of the Vector Space Model

For each query, the search system uses a measure $Rel(q, d)$ to score how similar that query is to the documents, then ranks the results.

The idea of the Vector Space Model is to **represent text and queries as vectors**. $Rep(d)$ for docs and $Rep(q)$ for the query both produce vectors. Then **compute how similar the query is** to each document with $Sim(Rep(q), Rep(d))$, and find the docs that fit the query best.

1. Turn queries and docs into vectors like this:

   $$
   d_j = ( w_{1,j} ,w_{2,j} , \dotsc ,w_{t,j} )
   $$

   $$
   q = ( w_{1,q} ,w_{2,q} , \dotsc ,w_{n,q} )
   $$

2. Use a distance measure on the vectors $q$ and $d_j$ to rank the docs.

![](/media/2019/ir-vector-space-model/query-vs-docs.svg)

<figure>
	<blockquote>
		<p>Relevant = Similarity</p>
	</blockquote>
</figure>

### Assumptions

- Queries and documents are represented in the same format (same size, same way of encoding weights).
- $Relevance(d, q) \Leftrightarrow similarity(d, q)$

- $similarity(d, q)$ can be any distance measure on vectors (for example [Euclidean](https://en.wikipedia.org/wiki/Euclidean_vector#Dot_product), [Cosine Similarity](https://en.wikipedia.org/wiki/Cosine_similarity), and so on)

$$
R(q) = \{ d \in C\ |\ rel(d, q) > \theta,\ rel(d, q) = \Delta( Rep(q), Rep(d) ) \}
$$

### The problems to solve

The questions to answer are:

1. How to represent $q$ and $d$, and the formulas for $Rep(d)$ and $Rep(q)$.
2. How to define the similarity formula $\Delta( Rep(q), Rep(d) )$

## 2. Concept vectors

Represent documents and the query with **concept vectors**.

- Each concept is one dimension.
- K concepts are a high-dimensional space.
- We need to define a weight for each dimension of the vector.

![](/media/2019/ir-vector-space-model/concept-vector.svg)

## 3. Finding weights for the vector

How you choose and compute vector weights matters a lot. It affects how accurate the ranking algorithms are. Words get different weights because not every word is equally important. Using raw term counts as the vector is not optimal. Inside a document, some words carry more information than others.

There are many weighting techniques: TF, IDF, TF-IDF, and more.

### a. TF: Term frequency

A word that shows up often in a sentence is important. This formula counts how often each word appears in the sentence.

$$
tf(t, d) = f(t, d) \sim \text{frequency of t in d}
$$

**TF normalization**: sentences have different lengths, so raw counts can be unfair. A few normalization tricks reduce that.

- Divide by the sentence length.
- $tf(t, d) = \log(1+f_{{t,d}})$
- $tf(t, d) = {\displaystyle K+(1-K){\frac {f_{t,d}}{\max _{\{t'\in d\}}{f_{t',d}}}}}$

### b. IDF: Inverse document frequency

A word that shows up in every sentence does not mean much (for example _a, the, are, thì, là, ..._). The IDF weight is the inverse of how often the word appears across documents.

$$
\mathrm{idf}(t, D) =  \log \frac{N}{1 + |\{d \in D: t \in d\}|}
$$

Where:

- $N$: the number of documents in the corpus $N = {|D|}$
- $|\{d \in D: t \in d\}|$: the number of docs where term $t$ appears. Add 1 in the denominator so you do not divide by zero if the term never appears in the corpus: $1 + |\{d \in D: t \in d\}|$.

### c. TF-IDF: Term frequency - Inverse document frequency

Multiplying TF and IDF combines the two measures. The word appears often in the sentence, and it is not a common word that appears in every sentence.

$$
\mathrm {tfidf} (t,d,D)=\mathrm {tf} (t,d)\cdot \mathrm {idf} (t,D)
$$

## 4. Similarity measures

Once you have vectors for the query and the docs, similarity is the distance between those vectors.

### a. Euclidean distance

The formula, from Wikipedia:

$$
d(\mathbf{d}, \mathbf{q}) = \sqrt{(d_1-q_1)^2+(d_2-q_2)^2+\cdots+(d_n-q_n)^2}
$$

$$
= \sqrt{\sum_{i=1}^n (d_i-q_i)^2}.
$$

Downside:

- Longer docs get penalized because they contain more other words, which add noise and push the distance up.

### b. Manhattan

Manhattan distance, also called L1 distance, measures the distance between two vectors as

$$
d_{1}(\mathbf {p} ,\mathbf {q} )=\|\mathbf {p} -\mathbf {q} \|_{1}=\sum _{i=1}^{n}|p_{i}-q_{i}|
$$

### c. Angle

How much the vectors overlap is another common comparison. The usual angle measure is cosine similarity.

$$
\text{similarity} = \cos(\theta) = \frac{\mathbf{A} \cdot \mathbf{B}}{|\mathbf{A}| |\mathbf{B}|} = \frac{\sum_{i=1}^{n}{A_iB_i}}{\sqrt{\sum_{i=1}^{n}{A_i^2}} \sqrt{\sum_{i=1}^{n}{B_i^2}}}
$$

---

After you represent them as vectors and compute the distance, you can rank the retrieved documents against each query vector.

![](/media/2019/ir-vector-space-model/query-vs-docs-sorted.svg)

## 5. Pros and cons of the Vector Space Model

### a. Pros

- Easy to understand and easy to implement
- Studied for a long time, and experiments show it works and is practical
- Widely used today
- There are many different TF-IDF formulas

### b. Cons

- For the result to be correct, we assume:
  - Sentences are independent of each other
  - Queries and documents are the same kind of thing
- There are many parameters to tune
  - The vocabulary
  - Parameters inside the normalize functions
  - The threshold for picking the top results
