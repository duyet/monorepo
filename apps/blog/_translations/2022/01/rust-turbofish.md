---
title: "Rust: Turbofish ::<>"
description: "When you need to name the type for a generic function, method, struct, or enum, Rust has a special syntax for it called the turbofish."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

![Rust Turbofish](/media/2022/01/rust-turbofish.png)

When you need to name the type for a generic function, method, struct, or enum,
Rust has a special syntax for it called the turbofish. The rule is: whenever you see

```rust
$ident<T>
```

in a definition, you can write it as

```rust
$ident::<T>
```

to name the type of the generic parameter. A few examples.

# Generic function

`std::mem::size_of()` is defined like this:

```rust
pub fn size_of<T>() -> usize
```

Call `size_of` with the turbofish:

```rust
std::mem::size_of::<u32>()
// 4
```

That tells you the size of `u32` in bytes.

# Generic method

You will see the turbofish a lot on `str`'s `parse()`:

```rust
fn parse<F>(&self) -> Result<F, F::Err> where F: FromStr
```

Use the turbofish to say which type `str` should parse into.

```rust
"1234".parse::<u32>()
```

Another common one is `Iterator`'s `collect()`:

```rust
fn collect<B>(self) -> B where B: FromIterator<Self::Item>
```

The compiler already knows the type of `Self::Item` you are collecting,
so you often do not write it out. Use `_` and let the compiler infer it. For example:

```rust
let a = vec![1u8, 2, 3, 4];

a.iter().collect::<Vec<_>>();
```

While we are on `Iterator`, the turbofish also works with `sum()` and `product()`.

```rust
fn sum<S>(self) -> S where S: Sum<Self::Item>
fn product<P>(self) -> P where P: Product<Self::Item>
```

Like this:

```rust
[1, 2, 3, 4].iter().sum::<u32>()
[1, 2, 3, 4].iter().product::<u32>()
```

# Generic struct

When the compiler does not have enough information to infer a generic struct,
you can use the turbofish there too. `Vec` is defined like this:

```rust
pub struct Vec<T> { /* fields omitted */ }
```

To build a new `Vec` with `Vec::new()` you can write:

```rust
Vec::<u8>::new()
```

The turbofish goes after `Vec::`, not after `new`,
because the struct is generic, not the `new` method.
A bit odd, but it still follows the turbofish rule. Another example:

```rust
std::collections::HashSet::<u8>::with_capacity(10)
```

That builds a `HashSet` with room for 10 elements. `HashSet` is defined like this:

```rust
pub struct HashSet<T, S = RandomState> { /* fields omitted */ }
```

You can use this syntax with every Rust collection.

# Generic enum

Enums do not follow that rule. An enum variant is not
scoped under the enum name, so the turbofish goes after the variant.
`Result` shows up everywhere in Rust:

```rust
#[must_use]
pub enum Result<T, E> {
  Ok(T),
  Err(E),
}
```

You write it like this:

```rust
Result::Ok::<u8, ()>(10)
Result::Err::<u8, ()>(())
```

`Result` is usually already in the prelude
(imported for you), so in practice people write:

```rust
Ok::<u8, ()>(10)
Err::<u8, ()>(())
```

# Reference

- [Generic Types, Traits, and Lifetimes](https://doc.rust-lang.org/book/ch10-00-generics.html#generic-types-traits-and-lifetimes)
- [Generics in the rust book](https://doc.rust-lang.org/book/generics.html)
- [Rust syntax index](https://doc.rust-lang.org/book/syntax-index.html)
- [https://matematikaadit.github.io/posts/rust-turbofish.html](https://matematikaadit.github.io/posts/rust-turbofish.html)
- [https://techblog.tonsser.com/posts/what-is-rusts-turbofish](https://techblog.tonsser.com/posts/what-is-rusts-turbofish)
