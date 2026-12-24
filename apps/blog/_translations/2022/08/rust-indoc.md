---
title: "Rust: indoc"
description: "indoc is a small crate for indented documents. The indoc!() macro takes a multiline string and un-indents it at compile time, stripping the leading whitespace on every line based on the first line."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

[`indoc`] is a small crate for indented documents.
The `indoc!()` macro takes a multiline string and un-indents it at compile time,
stripping the leading whitespace on every line based on the first line.

File: Cargo.toml

```toml
[dependencies]
indoc = "1"
```

Example:

```rust
use indoc::indoc;

fn main() {
    let testing = indoc! {"
        def hello():
            print('Hello, world!')

        hello()
    "};

    let expected = "def hello():\n    print('Hello, world!')\n\nhello()\n";
    assert_eq!(testing, expected);
}
```

[`indoc`] also works with raw strings `r# ... #` and byte strings `b" ... "`.

## References

- <https://rust-tieng-viet.github.io/crates/indoc.html>
- <https://docs.rs/indoc/latest/indoc/>
- <https://github.com/dtolnay/indoc>

[`indoc`]: https://github.com/dtolnay/indoc
