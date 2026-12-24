---
title: "Topic Modeling: finding topics for a set of articles"
description: "The question: with this many articles (more than 28,000), find a way to group them into different topics, and propose a reasonable way to name each topic. Company A expects a CSV with two columns: column 1 is the article name, column 2 is the matching topic name."
---

Company A works in market research. It collected data from Vietnamese online newspapers to see what the public cares about in social and lifestyle topics, and to help sales companies plan marketing better. The data was pulled down and stored in a database as text files (.txt), with no processing at all. While collecting, company A's technicians forgot to record the topic of each article as it was downloaded. What company A has now is a folder of more than 28,000 text files. Each file is the content of one article from some newspaper site.

The question: with this many articles (more than 28,000), find a way to group them into different topics. Propose a method to name each topic as reasonably as possible. Company A expects a CSV with two columns: column 1 is the article name, column 2 is the matching topic name.

[Download the 28,000-article dataset](https://ko-fi.com/s/9a2278983f) ([backup link](https://s.duyet.net/r/vnexpress-dataset-28k)).

---

With this much data, there are two jobs:

- Group the articles into different topics
- Name the topic of each group

Grouping documents into topics can use clustering algorithms such as K-means, topic mining with LDA (Latent Dirichlet Allocation), and so on. Both LDA and K-means require knowing k, the number of clusters, up front.

The number of clusters in the problem cannot be pinned down exactly. Looking at the data, most of the articles come from large news sites such as VnExpress and Tuoi Tre Online.

## 1. Looking at topic names on online newspapers

A short look at the topic menus on these sites. Sections on VnExpress are split into main sections, and each main section has smaller subsections.

[![](https://1.bp.blogspot.com/-TItqIphNgKI/V3R0PP5SioI/AAAAAAAAYnw/5JUCgLf8v4QSRGA3J4VnJDwBRePYD3HAgCK4B/s1600/vnexpress-category-duyetdev.png)](https://1.bp.blogspot.com/-TItqIphNgKI/V3R0PP5SioI/AAAAAAAAYnw/5JUCgLf8v4QSRGA3J4VnJDwBRePYD3HAgCK4B/s1600/vnexpress-category-duyetdev.png)

- Some sites have their own sections. Video (http://video.vnexpress.net) and iOne (http://ione.vnexpress.net) are small sections of VnExpress, but they have child topics with the same names as all of VnExpress's large sections.
- When you collect articles from many sources, some articles are duplicates (or nearly so), but two papers name the topic differently.
- Some aggregators (Zing.vn, Bao Moi, ...) pull news from the official sites and file the articles into equivalent sections.

## 2. Looking at the raw data

The collected data is text. Each file is one article. Every article is noisy (extra related-article links, most-read lists, and so on were collected too).

[![](https://1.bp.blogspot.com/-_u_ejZfg6eQ/V3R9SHspd-I/AAAAAAAAYn8/sJQOPCkb1SEL6NHHs9thWaf-FJsueyBYACLcB/s1600/data_sample_1.png)](https://1.bp.blogspot.com/-_u_ejZfg6eQ/V3R9SHspd-I/AAAAAAAAYn8/sJQOPCkb1SEL6NHHs9thWaf-FJsueyBYACLcB/s1600/data_sample_1.png)

The crawl also picked up photo articles (only the image caption was collected) and video articles (video length in seconds, and so on).

[![](https://4.bp.blogspot.com/-zSNeWirvBSs/V3R9p6KHnYI/AAAAAAAAYoM/DOj9UDADcJETucj2VxdunOFPQjOzkMU5wCLcB/s1600/data_sample_2.png)](https://4.bp.blogspot.com/-zSNeWirvBSs/V3R9p6KHnYI/AAAAAAAAYoM/DOj9UDADcJETucj2VxdunOFPQjOzkMU5wCLcB/s1600/data_sample_2.png)

This data is quite noisy and hard to pull features from. It needs a preprocessing pass before these articles can be used.

## 3. How to do it

### 3.1. Proposed methods

The data is hard, the number of topics is unknown, and so is how topics get named. There are several ways to group the articles.
We agree to split articles only into main topics (not into smaller nested topics). In general, these are the ways to group articles that share a topic:

- Use [DBSCAN](https://en.wikipedia.org/wiki/DBSCAN) (Density-based spatial clustering of applications with noise). This algorithm was proposed to find clusters in a dataset (it accepts noisy data), and with DBSCAN you do not need to know the number of clusters up front. The downside is high complexity. It runs slowly.

[![](https://3.bp.blogspot.com/-6KuIa9uBKw8/V3SGXQ5OCHI/AAAAAAAAYog/re6Sz8TwjmsIqdSetzGlQVbC7gDMfsN1gCLcB/s640/dbscan-idea.png)](https://3.bp.blogspot.com/-6KuIa9uBKw8/V3SGXQ5OCHI/AAAAAAAAYog/re6Sz8TwjmsIqdSetzGlQVbC7gDMfsN1gCLcB/s1600/dbscan-idea.png)

- Use K-means. K-means clusters the articles into a fixed number of clusters k. You can estimate k from the topic-name analysis above. Company A collected from newspapers in social and lifestyle topics. Putting them together, the topics are: News, World, Business, Entertainment, Sports, Law, Education, Health, Family, Travel, Science, Digital, Cars, Community, and Other. The estimate is about 13 to 15 clusters. If the "Other" articles diverge a lot, adjust k to fit.
- Use text classification. This can take time, but it works, and it solves both grouping and naming. Collect and extract a set of articles from every topic on the online papers. That set includes the article and its label (topic). Use statistical methods or machine learning tools to build a model, then use the model to classify company A's 28,000 documents.

Naming topics: with methods 1 and 2, after the articles are clustered you still have to name the topics. From each group, extract characteristic keywords with a bag-of-words model, compute frequency, and pick the characteristic keywords. From those keywords you can infer the topic, by hand or automatically. For accurate results, stopwords, special symbols, and so on have to be filtered out of the article set.

[![](https://3.bp.blogspot.com/-bJ5jBLzPvQ8/V3SLnWQkOjI/AAAAAAAAYow/_zYLSmcQyaEB7VL5JLLykLDQSrZWqThagCLcB/s1600/chu-de-tui-tu.png)](https://3.bp.blogspot.com/-bJ5jBLzPvQ8/V3SLnWQkOjI/AAAAAAAAYow/_zYLSmcQyaEB7VL5JLLykLDQSrZWqThagCLcB/s1600/chu-de-tui-tu.png)

### 3.2. The experiment

Within the limits here, I cannot try every method above. I pick one traditional method: collect again and classify topics with SVM. The method has 4 basic steps:

![https://2.bp.blogspot.com/-vG0Kj5fx5cE/V3SWSGCP_lI/AAAAAAAAYpI/lAou9gxVbwc1BoIRIY_b-mHeXNstPTfLQCLcB/s1600/docs-tokenizer.png](https://2.bp.blogspot.com/-vG0Kj5fx5cE/V3SWSGCP_lI/AAAAAAAAYpI/lAou9gxVbwc1BoIRIY_b-mHeXNstPTfLQCLcB/s1600/docs-tokenizer.png)

- Step 1: Collect and extract
  Collect and extract a set of articles from VnExpress.net, with the matching topic for each article. These topics become the standard topics for company A's 28,000 articles.
- Step 2: Preprocess the data
  The document set (both the newly collected articles and the raw data already on hand) is split into sentences and words, and punctuation and stopwords are removed. After this step, each document is the set of words that survived the filter.
  Vietnamese sentence and word segmentation uses [vnTokenizer](http://mim.hus.vnu.edu.vn/phuonglh/softwares/vnTokenizer), with an accuracy the author reports as 96% to 98%. Stopwords are removed from the result with a [Vietnamese stopword dictionary](https://github.com/stopwords/vietnamese-stopwords).

[![](https://2.bp.blogspot.com/-vG0Kj5fx5cE/V3SWSGCP_lI/AAAAAAAAYpI/lAou9gxVbwc1BoIRIY_b-mHeXNstPTfLQCLcB/s640/docs-tokenizer.png)](https://2.bp.blogspot.com/-vG0Kj5fx5cE/V3SWSGCP_lI/AAAAAAAAYpI/lAou9gxVbwc1BoIRIY_b-mHeXNstPTfLQCLcB/s1600/docs-tokenizer.png)

- Step 3: Vectorize the documents
  The words from preprocessing are unstructured, so to classify them with machine learning they have to be turned into vectors. A bag-of-words model is used. Under that model, unstructured text (different lengths) is represented as a vector of how often each word appears in the document.
  From word frequency, each document's vector is computed with TF\*IDF ([reference](https://en.wikipedia.org/wiki/Tf%E2%80%93idf)).

This formula scores how important a word is to a document in the context of the corpus.

- TF (term frequency) is how often a word appears in a document.
- IDF (inverse document frequency) is the inverse frequency of a word in the corpus.

The result of this step is a probability-distribution vector of the word set that represents each document's topic. Words whose TF\*IDF is under a set threshold are dropped. The filter keeps words that are characteristic enough of the topic, and drops words that are too rare or too common.

- Step 4: Classify the documents
  Classify with the SVM machine learning method.
  After the processing steps, the input documents are represented by a set of vectors. Those vectors are the input to a traditional SVM. SVM is a binary classifier, so you have to organize combinations of One-vs-All or All-vs-All classification.
  After classification, each document gets a topic label based on the articles that were collected.

The whole process can be summarized like this.

[![](https://3.bp.blogspot.com/-ImcDoVM3LpY/V3S4fB9HuII/AAAAAAAAYpc/2MRkvcDnlFQOvflExJczB9uWRIjVFa58ACLcB/s1600/progress.png)](https://3.bp.blogspot.com/-ImcDoVM3LpY/V3S4fB9HuII/AAAAAAAAYpc/2MRkvcDnlFQOvflExJczB9uWRIjVFa58ACLcB/s1600/progress.png)

## Wrap-up

After processing, you have the result set of 28,000 documents with their topics. With this much data, a traditional single-machine model cannot analyze it quickly or well. You can add distributed data and parallel tasks to raise throughput. Concretely, the MapReduce model in [Apache Hadoop](http://hadoop.apache.org/) or [Apache Spark](https://spark.apache.org/).
