---
title: "Rust: Ownership"
description: "Ownership is one of Rust's defining features. It is how Rust guarantees memory safety without a garbage collector."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

_Ownership_ is one of Rust's defining features. It is how Rust guarantees memory safety without a garbage collector.

# What is ownership?

Ownership is a new concept. Every program has to manage the
memory it uses while it runs. Some languages use
garbage collection to find and free memory at runtime. In others,
the programmer allocates and frees memory by hand. Rust takes
a different path. Memory is managed by an ownership system: a set of rules
the compiler checks at compile time. That is how Rust pushes us to write
memory-safe code, and how it catches mistakes at compile time.
The better you understand ownership, the safer and more efficient
the code you can write.

For the full treatment, the Rust Book is very detailed:
[https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html#ownership-rules)

### Ownership rules

The _ownership rules_, in short:

- Every value in Rust has a variable that is its owner.
- There is only one owner at a time.
- When the owner leaves scope, the value is dropped.

### Borrow checker

By tracking data through those rules,
the borrow checker can tell when data needs to be initialized
and when it needs to be freed, or dropped.
In practice, using a variable falls into one of three cases:
you move the data and give up ownership; you copy the data to another variable;
or you use a reference (a pointer) to the data, keep ownership,
and lend (borrow) it for a while.

Two rules matter:

1. Pass a variable (not a reference to it) into another function and you lose ownership. That function owns the variable. You cannot use it again in the old context.
2. Pass a reference to a variable and you can **immutable**-borrow it as many times as you want, or **mutable**-borrow it once.

Example: this program does not compile.

```rust
fn hold_my_vec<T>(_: Vec<T>) {}

fn main() {
  let x = vec![1, 2, 3];
  hold_my_vec(x);

  let z = x.get(0);
  println!("Got: {:?}", z);
}
```

The compiler says this: `rustc main.rs`

```rust
error[E0382]: borrow of moved value: `x`
    --> main.rs:7:13
  |
4 |  let x = vec![1, 2, 3];
  |      - move occurs because `x` has type `Vec<i32>`, which does not implement the `Copy` trait
5 |  hold_my_vec(x);
  |              - value moved here
6 |
7 |  let z = x.get(0);
  |          ^^^^^^^^ value borrowed here after move
  |
  = note: borrow occurs due to deref coercion to `[i32]`
```

The error says `Vec<i32>` does not implement the
[Copy trait](https://doc.rust-lang.org/std/marker/trait.Copy.html),
so the data is moved or borrowed into
`hold_my_vec()`. Line 7 cannot run because `x` was
moved into that function.

`Vec` cannot implement `Copy`, but it does implement
[Clone](https://doc.rust-lang.org/core/clone/trait.Clone.html).
If you only want the compiler to stop complaining, this is the fast way.
Cloning usually costs a lot, especially for large objects.

```rust
fn hold_my_vec<T>(_: Vec<T>) {}

fn main() {
  let x = vec![1, 2, 3];
  hold_my_vec(x.clone()); // <-- x.clone()

  let z = x.get(0);
  println!("Got: {:?}", z);
}
```

Here `hold_my_vec` does nothing except
take ownership. A better way is **references.** Instead of
letting the function take ownership, lend it the value.
Pass a reference — a borrowed value.

```rust
fn hold_my_vec<T>(_: &Vec<T>) {}

fn main() {
  let x = vec![1, 2, 3];
  hold_my_vec(&x); // <--- &x

  let z = x.get(0);
  println!("Got: {:?}", z);
}
```

The function borrows the value, and
you can keep using it in the rest of the program.

More in the Rust Book: [Ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html),
[References and Borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html#references-and-borrowing), and
[The Slice Type](https://doc.rust-lang.org/book/ch04-03-slices.html#the-slice-type).
