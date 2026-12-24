---
title: Why Rust for Data Engineering
description: "Why pick Rust for data engineering? Seven reasons, from performance and memory safety to WebAssembly and data tools such as Apache Arrow, DataFusion, and Polars, plus the tradeoffs, the learning curve, and where Rust is headed for data engineering and big data processing."
---

Rust is one of the fastest-growing languages,
and it has ranked among the most loved languages for
years in the [StackOverflow Survey](https://insights.stackoverflow.com/survey/2021#most-loved-dreaded-and-wanted-language-love-dread).

![For the sixth year, Rust is the most loved language, while Python is the most wanted language for its fifth year.](https://1.bp.blogspot.com/-vMsrOjluhsk/YaEajTOjloI/AAAAAAACXhA/jPU7jYzICwgqE9pju-oDp0uFQLIzOsnqwCLcBGAsYHQ/s0/stackoverflow-surveys.png)

I am a data engineer, so I use Python (and TypeScript) as my main language every day, like every other DE.
I still wanted another language, because

- I wanted to remember how a low-level, high-performance language feels. Python made me forget that a long time ago.
- Python is a bad fit for some of what I need (building tools, building CLIs, dependency management that wears me out, edge cases I cannot control, and so on).

I spent a long time choosing between [Golang and Rust](https://bitfieldconsulting.com/golang/rust-vs-go).
Fossil uses Golang for microservices, and the performance is genuinely good.
Rust is similar, and people [compare it with Golang](https://bitfieldconsulting.com/golang/rust-vs-go) all the time.
Both sit close to C++ in syntax, and both are in the same performance band. I have read
dozens of benchmark posts.
They also deal with code safety, and the tooling is good enough,
standard, and simple for day-to-day work (`go fmt`, `cargo fmt`, `cargo test`, and so on).

# Why Rust?

I pick a language by whether it covers most of what I actually do:
data engineering, distributed systems, and web development.

I decided to start with Rust, because

## 1. End to end

Rust can work with the OS, networking, and embedded systems. Mozilla created it. Rust is used at **[Facebook](https://engineering.fb.com/2021/04/29/developer-tools/rust/)**, **[Apple](https://twitter.com/oskargroth/status/1301502690409709568)**, **[Amazon](https://aws.amazon.com/blogs/opensource/why-aws-loves-rust-and-how-wed-like-to-help/)**, **[Microsoft](https://twitter.com/ryan_levick/status/1171830191804551168)**, and **[Google](https://security.googleblog.com/2021/04/rust-in-android-platform.html)** for systems infrastructure, encryption, and virtualization. A few well-known projects: **[Firecracker](https://github.com/firecracker-microvm/firecracker)** (AWS), **[Bottlerocket](https://github.com/bottlerocket-os/bottlerocket)** (AWS), **[Quiche](https://github.com/cloudflare/quiche)** (Cloudflare), and **[Neqo](https://github.com/mozilla/neqo)** (Mozilla).

Rust for the web: **[WebAssembly](https://webassembly.org/docs/use-cases/)** *(WASM)*. I also work with TypeScript and React to build web tools. WASM is a current trend. More NPM packages are written in Rust and can run in the frontend. Rust is also replacing pieces of the JavaScript ecosystem: minification (Terser), transpilation (Babel), formatting (Prettier), bundling (webpack), linting (ESLint). - **[SWC](http://swc.rs/)** is written in Rust. It compiles, minifies, and bundles TypeScript. SWC is used by tools such as Next.js, Parcel, and Deno. - **[Deno](https://deno.land/)** is a JavaScript and TypeScript runtime written in Rust by the author of Node.js.

## 2. Performant by default

I have used Python for years, on all kinds of projects: data platforms, backends, tools.
Python is not a good choice when you need absolute performance,
and performance is not always a system-design problem. Sometimes it is the language.

An easy example: sorting in Python is extremely slow (because of how a `for loop` works), so people write it in C, and we get libraries written in Cython (https://github.com/numpy/numpy/blob/main/numpy/core/src/npysort/timsort.cpp).

## 3. Memory safe

Rust code is safe. The compiler catches most mistakes and explains them clearly.
You have to get used to [borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html),
[ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html),
and [lifetimes](https://doc.rust-lang.org/book/ch10-00-generics.html) to understand Rust.
Those rules make the code safer. More than 60% of programming bugs
come from memory management, and in Rust that shows up at compile time.

## 4. Data-intensive system design

A lot of data projects are being written, or rewritten, in Rust (Thrift Rust, Kafka client for Rust, Apache Arrow, and so on).

A lot of Rust design patterns also fit data-intensive applications.

I have been pushed by a lot of Rust posts. One of them is **[Rust is for Big Data (#rust2018)](https://andygrove.io/2018/01/rust-is-for-big-data/)**. Andy wrote Apache Arrow DataFusion and the Ballista query engines. He guesses that if Apache Spark had been written in Rust from the start, it would perform better, and more importantly it could be *predictable* and *reliable*. I agree. Spark often hits the JVM's OutOfMemory problem.

```rust
let mut ctx = ExecutionContext::new();

ctx.register_csv("example", "tests/example.csv", CsvReadOptions::new()).await?;

// create a plan
let df = ctx.sql("SELECT a, MIN(b) FROM example GROUP BY a LIMIT 100").await?;

// execute the plan
let results: Vec<RecordBatch> = df.collect().await?;

// format the results
let pretty_results = arrow::util::pretty::pretty_format_batches(&results)?;

let expected = vec![
    "+---+----------------+",
    "| a | MIN(example.b) |",
    "+---+----------------+",
    "| 1 | 2              |",
    "+---+----------------+"
];

assert_eq!(pretty_results.trim().lines().collect::<Vec<_>>(), expected);
```

## 5. Language tooling

I fell for Cargo, Rust's official tool.
Cargo is genuinely strong. It makes dependencies easy, and it lets you split a project into smaller crates
without the headache of `PYTHONPATH` in Python.
Tools like `cargo fmt` (everyone's code looks the same) and `cargo clippy` (people can tell what you are writing) make
community standards easier than they used to be.

![Cargo Clippy](/media/2021/11/duyet-clippy.png)

## 6. Rust tests and documentation

Rust and Cargo give you several kinds of tests: unit tests, tests inside a module, integration tests
in a `tests/` directory, and tests in the docs. Doc tests on examples are special, and they are my favorite.
The docs stay correct, and the unit test sits right there.

![Rust doc](/media/2021/11/duyet-rust-doc.png)

The other thing is how good Rust's docs are, official and third-party.
At the start I only needed The Book (https://doc.rust-lang.org/book/). Everything is explained in detail.

## 7. A lot of big companies

A lot of tech giants use Rust and contribute to it, since it left Mozilla and the Rust Foundation was formed.

![Rust Foundation](/media/2021/11/duyet-rust-doc.png)

Google funds projects such as the [mod_tls](https://www.zdnet.com/article/a-rust-based-tls-library-outperformed-openssl-in-almost-every-category/) module for Apache HTTP, [Fuchsia](https://fuchsia.dev/fuchsia-src/development/languages/rust), [Rust in the Android platform](https://security.googleblog.com/2021/04/rust-in-android-platform.html), and [Google backs effort to bring Rust to the Linux kernel](https://www.zdnet.com/article/google-backs-effort-to-bring-rust-to-the-linux-kernel/).

AWS has also said [Why AWS loves Rust, and how we'd like to help](https://aws.amazon.com/blogs/opensource/why-aws-loves-rust-and-how-wed-like-to-help/). [Firecracker](https://github.com/firecracker-microvm/firecracker) (the backend of AWS Lambda) and the work on [tokio](https://github.com/tokio-rs/tokio) are contributions that show Rust working. AWS hired Rust and Tokio contributors and stood up an [AWS Rust team](https://aws.amazon.com/blogs/opensource/innovating-with-rust/) that works 100% on these open-source projects.

Rust use keeps growing, and
[Microsoft joins Rust Foundation](https://cloudblogs.microsoft.com/opensource/2021/02/08/microsoft-joins-rust-foundation/)
shows Microsoft contributing back.

# Rust tools and frameworks for big data and parallel processing

There are fewer libraries, but Rust still has crates and tools for the basic, common problems:

- `vector`: a high-performance, end-to-end (agent and aggregator) observability data pipeline, by Datadog. See https://vector.dev
- `polars`: blazingly fast DataFrames in Rust. See https://github.com/pola-rs/polars
- `serde`: a crate for serializing and deserializing Rust structures
- `rayon`: program parallel computations, perform sequential calculations, provide a data-race free solution.
- `tokio` is an event-driven, non-blocking I/O platform for writing asynchronous network applications in Rust. See [https://tokio.rs](https://tokio.rs/)
- `diesel`: a safe, extensible ORM and query builder. See [https://diesel.rs](https://diesel.rs/)
- `regex`: see https://lib.rs/crates/regex
- `DataFusion`: an extensible query execution framework that uses [Apache Arrow](https://arrow.apache.org/) as its in-memory format. DataFusion supports both SQL and a DataFrame API for building logical query plans, plus a query optimizer and parallel execution over partitioned data sources (CSV and Parquet). See [https://github.com/apache/arrow-datafusion](https://github.com/apache/arrow-datafusion), [arrow-rs](https://github.com/apache/arrow-rs)
- `Ballista`, from what I have skimmed, is a distributed scheduler for Apache Arrow and DataFusion. It runs on Docker and Kubernetes as a Ballista cluster.
- [Timely dataflow](https://github.com/TimelyDataflow/timely-dataflow): a low-latency cyclic dataflow computational model, introduced in the paper [Naiad: a timely dataflow system](http://dl.acm.org/citation.cfm?id=2522738). The project aims to build a distributed data-parallel compute engine that can scale one program from a single thread on a laptop to a very large cluster of machines.

# Pain points

**Steep learning curve**: Rust is a loved language, but the syntax feels
different, hard, and the learning curve is steep. You will not pick it up in a short time.
Learning a language is not just learning its syntax.
You have to learn Rust's complicated syntax, the common idioms, macros, how the popular libraries are used, the lifetime rules, and so on.
That takes weeks, maybe months, if you practice regularly.
With Python, Go, and similar languages you feel productive on day one. Rust is the opposite.
It slows you down a lot, and that discourages almost anyone.
Easy to see why Rust is still not in the top 10 most popular languages.

**WTF `From`, `TryFrom`, `AsRef`, `Arc`, `Pin`, `Feature`, `Rc`, and so on**: you get buried under concepts you have to know.
A lot of familiar methods show up in Rust projects: `.into()`, `.unwrap()`, `.from()`, and so on.
You also have to care more about basic computer and memory ideas, such as the heap and the stack.
Once that forgotten knowledge is familiar again, you will be more confident than before.

![](/media/2022/01/duyet-rust-pain-point.png)

Rust was designed to solve a few very hard programming problems,
because the concepts are different, and it solves them in a very different way.

Rust is relatively new, so it has **far fewer libraries** than Python.
If you use it, you rewrite a large amount of code from scratch.
For a programmer with little low-level background, Rust is also a challenge.

I think a lot has been written about data engineers,
[data analysts](https://datacrayon.com/shop/product/data-analysis-with-rust-notebooks/), and
[data scientists](https://www.nature.com/articles/d41586-020-03382-2) starting to
pay attention to Rust. It is still very hard for Rust to replace Python.

The Rust team has improved this a lot, and will keep doing so in the
[future](https://matklad.github.io//2020/09/12/rust-in-2021.html).
I already see it get much faster through incremental builds.

# Summary

## Where Rust is strong for data engineering

**1. Performance and efficiency**
- ⚡ Speed comparable to C/C++, and much faster than Python
- 💰 Lower infrastructure cost because of that performance
- 🔋 A low resource footprint, which fits containerized environments

**2. Safety and reliability**
- 🛡️ Memory safety without a garbage collector
- 🐛 Bugs caught at compile time, fewer production issues
- 📊 Predictable performance (no GC pauses like the JVM or Go)

**3. Modern tooling**
- 📦 Cargo, an excellent package manager and build tool
- 🔧 `cargo fmt`, `cargo clippy`, enforcing best practices
- 📝 Built-in testing and documentation with examples
- 🔍 Excellent IDE support (rust-analyzer)

**4. A growing data ecosystem**
- Apache Arrow and DataFusion, a high-performance query engine
- Polars, a DataFrame library faster than Pandas
- Vector, an observability data pipeline (Datadog)
- Plenty of bindings for Kafka, Thrift, PostgreSQL, Redis, and so on

**5. Cross-platform and versatile**
- 🌐 WASM support, run Rust in the browser
- 🐧 Cross-compilation is straightforward
- 📱 From embedded systems to cloud services
- 🔌 FFI with Python, Node.js, and other languages

## Challenges and considerations

**Learning curve**
- ⏰ Time to get good at it (weeks to months)
- 🧠 New concepts: ownership, borrowing, lifetimes
- 📚 Steep, but the documentation is high quality

**Ecosystem maturity**
- 📦 Fewer libraries than Python or Java for some use cases
- 🔄 Some APIs are not as stable as in older languages
- 👥 A smaller community, but it is growing fast

**Compilation time**
- ⏱️ Compile time can be slow on large projects
- 💡 It keeps improving with incremental compilation
- 🚀 The tradeoff is runtime performance and safety

## When should you use Rust?

**Use Rust when:**
- ✅ The application is performance critical
- ✅ Long-running services need high reliability
- ✅ You are processing large datasets
- ✅ You are building tools and CLIs for data engineers
- ✅ Distributed systems and networking
- ✅ You are replacing legacy C/C++ systems

**You do not need Rust yet when:**
- ❌ Rapid prototyping and PoCs
- ❌ The team has no bandwidth to learn it
- ❌ The ecosystem is missing a critical library
- ❌ The business logic is simple and has no performance requirement

## The future of Rust in data engineering

Rust is being adopted more widely:
- **Big tech**: Google, Microsoft, AWS, and Meta all invest heavily
- **Data tools**: more new tools are written in Rust (delta-rs, datafusion, polars)
- **Python integration**: PyO3 makes it easy to write Python extensions in Rust
- **Cloud native**: Rust fits serverless and edge computing

My guess for the next 3 to 5 years: Rust becomes one of the main languages for:
- The infrastructure layer of data platforms
- High-performance data processing engines
- CLI tools and developer tooling

**Advice:**
- 🎯 Start with small projects and tools
- 📖 Read [The Rust Book](https://doc.rust-lang.org/book/) first
- 💻 Practice with [Rustlings](https://github.com/rust-lang/rustlings)
- 🤝 Join the community: [Rust Discord](https://discord.gg/rust-lang) or [r/rust](https://reddit.com/r/rust)
- 🔄 Combine it with Python and take the best of both

<div class="noti">See more in the <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series</div>

# References

- StackOverflow: [Most loved, dreaded, and wanted](https://insights.stackoverflow.com/survey/2021#technology-most-loved-dreaded-and-wanted)
- [Rust Is The Future of JavaScript Infrastructure](https://leerob.io/blog/rust)
- [Rust vs Go](https://bitfieldconsulting.com/golang/rust-vs-go)
- [I wrote one of the fastest DataFrame libraries](https://www.ritchievink.com/blog/2021/02/28/i-wrote-one-of-the-fastest-dataframe-libraries/)
- [Why scientists are turning to Rust](https://www.nature.com/articles/d41586-020-03382-2)
- [Rust is for Big Data (#rust2018)](https://andygrove.io/2018/01/rust-is-for-big-data/)
- [42 Companies using Rust in production](https://kerkour.com/rust-in-production-2021/)
- [Rust Production Users](https://www.rust-lang.org/production/users)
- [Are We Web Yet?](https://www.arewewebyet.org/) - Tracking Rust's web ecosystem
- [Awesome Rust](https://github.com/rust-unofficial/awesome-rust) - Curated list of Rust libraries
- https://lib.rs
