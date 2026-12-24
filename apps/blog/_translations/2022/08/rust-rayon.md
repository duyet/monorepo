---
title: "Rust: Rayon, a Data Parallelism Library"
description: "rayon is a data-parallelism library for Rust. It is small, and it is easy to turn sequential compute into parallel compute without data races."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

[`rayon`] is a data-parallelism library for Rust. It is small, and it is easy to turn
sequential compute into parallel compute without data races.

File: Cargo.toml

```toml
[dependencies]
rayon = "1.5"
```

Example:

```rust
use rayon::prelude::*;

fn sum_of_squares(input: &[i32]) -> i32 {
    input.par_iter() // <-- chỉ cần sử dụng `par_iter()` thay vì `iter()`!
         .map(|&i| i * i)
         .sum()
}
```

[Parallel iterators](https://docs.rs/rayon/*/rayon/iter/index.html)
decide how to split the data into smaller tasks and
adapt so you get maximum performance.
Rayon also gives you [`join`] and [`scope`] when you
want to drive the parallel tasks yourself.

For how [`rayon`] works, read the author's post:
<https://smallcultfollowing.com/babysteps/blog/2015/12/18/rayon-data-parallelism-in-rust/>

## Demo & benchmark

<https://rust-tieng-viet.github.io/crates/rayon.html#demo--bench>

## References

- [Rayon: data parallelism in Rust](https://smallcultfollowing.com/babysteps/blog/2015/12/18/rayon-data-parallelism-in-rust/)
- <https://www.youtube.com/watch?v=gof_OEv71Aw>
- <https://github.com/rayon-rs/rayon>

[`rayon`]: https://github.com/rayon-rs/rayon
[`join`]: https://docs.rs/rayon/*/rayon/fn.join.html
[`scope`]: https://docs.rs/rayon/*/rayon/fn.scope.html
