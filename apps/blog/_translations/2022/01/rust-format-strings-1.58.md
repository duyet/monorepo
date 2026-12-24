---
title: "Rust: Format Strings in 1.58"
description: "Rust 1.58.0 added a few format-string features I like."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

![](https://i.imgur.com/OrkBRwV.png)

`Rust 1.58.0` added a few format-string features I like.

You can capture a variable from the outer scope inside a format string with `{ident}`.

```rust
let x = "world";
println!("Hello {x}!");

// Hello world!
```

Debug output:

```rust
let items = vec![10, 20, 30];
println!("{items:?}")
// [10, 20, 30]

println!("{items:#?}")
// [
//    10,
//    20,
//    30,
// ]
```

You can also set a minimum width. The syntax is `:[width]`.

```rust
let items = ["these", "words", "are", "different", "sizes"];
let column1 = "item";
let column2 = "iter";
println!("{column1:10}| {column2}");
println!("----------------");
for (i, item) in items.iter().enumerate() {
    println!("{item:10}: {i}");
}

// item      | iter
// ----------------
// these     : 0
// words     : 1
// are       : 2
// different : 3
// sizes     : 4
```

Center:

```rust
println!("----------------");
for (i, item) in items.iter().enumerate() {
    println!("{item:^10}: {i}");
}

// ----------------
//    these   : 0
//    words   : 1
//     are    : 2
//  different : 3
//    sizes   : 4
```

Right-align:

```rust
println!("----------------");
for (i, item) in items.iter().enumerate() {
    println!("{item:>10}: {i}");
}

// ----------------
//      these: 0
//      words: 1
//        are: 2
//  different: 3
//      sizes: 4
```

To use an `i32` variable as the width, put `$` after the variable name.

```rust

let spaces = 10;
println!("hello {x:spaces$}!");

// "hello world     !"
```

Fill the gap with any character:

```rust
println!("right aligned: hello{x:->7}!");
println!("left aligned: hello{x:-<7}!");
println!("center aligned: hello{x:-^7}!");

// right aligned: hello--world!
// left aligned: helloworld--!
// center aligned: hello-world-!
```

To escape braces:

```rust
println!("Sometimes I need to print {{ or }} too!")
// Sometimes I need to print { or } too!
```

## References

- [Format Strings in Rust 1.58](https://www.rustnote.com/blog/format_strings.html#format-strings-in-rust-158)
- [Announcing Rust 1.58.0](https://www.rustnote.com/blog/format_strings.html)
