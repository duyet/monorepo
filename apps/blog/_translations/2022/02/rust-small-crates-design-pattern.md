---
title: "Rust Design Pattern: Prefer Small Crates"
description: "Prefer small crates that do one thing well. To stay effective, every crate has to be designed well, pick its dependencies carefully, and stay as independent as it can."
---

The [Rust in Vietnamese](/tag/rust-tiếng-việt/) series is part of the book [**Rust Tiếng Việt**](https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet).

Prefer Small Crates is one of the [patterns](/tag/rust-design-patterns) in the **[Structural Patterns](/tag/structural-patterns)** group.

- Behavioural Patterns
- Creational Patterns
- Structural Patterns
  - [**Prefer Small Crates**](/2022/02/rust-small-crates-design-pattern.html)

It is not really a design pattern. I read it as a way of thinking when you write Rust projects.

Cargo and [crates.io](http://crates.io/) make crates easy to manage.
A crate on crates.io cannot be edited or deleted after you publish it,
so any build that works today will still work later.
That only pays off if every crate is designed well,
picks its dependencies carefully, and stays as small as it can.

> Prefer small crates that do one thing well.

# Pros

- A small crate is easier to understand and easier to use. The code splits into modules more cleanly.
- Rust's smallest compilation unit is the crate. Splitting a project into crates lets the build run in parallel.
- Crates get reused across projects.
  - The `url` crate is part of the Servo browser engine, and it is used widely elsewhere because it stands alone and solves one specific problem.
  - The [AWS SDK for Rust](https://awslabs.github.io/aws-sdk-rust/) is split into many small crates, and those crates are used far beyond the AWS SDK itself.
    - `aws-sdk-*`
    - `aws-config`
    - `aws_smithy_client`
    - `aws_types`
- Independent small crates also make it easier to split work across a team on a large project.

# Cons

- This can slide into "dependency hell": one project depends on the same crate at two versions at once, and those versions conflict.
- Two crates that are too small can be less efficient than one larger crate, because the compiler does not do link-time optimization (LTO) by default.

# A few typical small crates

- [url](https://crates.io/crates/url): URL handling.
- [ref_slice](https://crates.io/crates/ref_slice): convert `&T` to `&[T]`. This [used to live in the standard library](https://github.com/rust-lang/rust/issues/27774#issuecomment-150058618) and was split out.
- [num_cpus](https://crates.io/crates/num_cpus): returns the number of CPUs on the current machine.
- [rand](https://crates.io/crates/rand): random number generators.
