---
title: "Rust: Trait"
description: "What is a Rust trait? Rust has primitives (i8, i32, str, and so on), structs, enums, and aggregates such as tuples and arrays. Those types are unrelated. They have methods to compute or convert from one to another, but a method is only a function, there for convenience. Traits are how Rust ties that together."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

<div class="toc">
  <p>In this post:</p>
  <ul>
    <li><a href="#what-is-a-trait">What is a trait?</a></li>
    <li><a href="#defining-a-trait">Defining a trait</a></li>
    <li><a href="#implementing-a-trait-for-a-type">Implementing a trait for a type</a></li>
    <li><a href="#default-implementations">Default Implementations</a></li>
    <li><a href="#traits-as-parameters">Traits as Parameters</a></li>
    <li><a href="#trait-bound">Trait Bound</a></li>
    <li><a href="#specifying-multiple-trait-bounds-with-the--syntax">Specifying Multiple Trait Bounds with the + Syntax</a></li>
    <li><a href="#where-clauses">where Clauses</a></li>
    <li><a href="#returning-types-that-implement-traits">Returning Types that Implement Traits</a></li>
    <li><a href="#using-trait-bounds-to-conditionally-implement-methods">Using Trait Bounds to Conditionally Implement Methods</a></li>
    <li><a href="#blanket-implementations">Blanket implementations</a></li>
    <li><a href="#trait-inheritance">Trait Inheritance</a></li>
    <li><a href="#wrap-up">Wrap-up</a></li>
  </ul>
</div>

Rust has primitives (`i8`, `i32`, `str`, and so on), structs, enums, and aggregates such as tuples and arrays. Those types are unrelated. They have methods to compute or convert from one to another, but a method is only a function, there for convenience. What do you do when one parameter can be several types? Some languages, Typescript and Python among them, use a union type like this:

```typescript
function notify(data: string | number) {
  if (typeof data == 'number') {
    // ...
  } else if (typeof data == 'number') {
    // ...
  }
}
```

What about Rust?

![Trait implementations for Display](https://i.imgur.com/ZKHSRQK.png)

# What is a trait?

You have probably seen a trait already: `Debug`, `Copy`, `Clone`, and so on.

A trait is an abstraction for adding functionality or behavior
to types, and for creating relationships between them.

A trait usually plays two roles:

1. It is like an interface in Java or C# (fun fact: the first name was `interface`). You can inherit an interface, but not the interface's implementation. That is how Rust can support [OOP](https://stevedonovan.github.io/rust-gentle-intro/object-orientation.html). It is a bit different. It is not quite an interface.
2. This role is more common. A trait is a generic constraint. Say you define a function. A parameter is _some type_. You do not care which, as long as that type has `method_this()` and `method_that()`. That _some type_ is a _generic type_. A function with a generic type parameter is a _generic function_. Requiring `method_this()`, `method_that()`, and the rest is a _generic constraint_. The examples below make this concrete.

To attach a trait to a type, you implement it.
`Debug` and `Copy` are so common that Rust has an attribute that implements them for you:

```rust
#[derive(Debug)]
struct MyStruct {
  number: usize,
}
```

More complicated traits you have to define yourself
with `impl`. Say you have the `Add` trait
([std::ops::Add](https://doc.rust-lang.org/std/ops/trait.Add.html#implementors))
to add two values of a type. Rust does not know how you want to add
those two values. You define it:

```rust
use std::ops::Add;

struct MyStruct {
  number: usize,
}

impl Add for MyStruct {    // <-- here
  type Output = Self;
  fn add(self, other: Self) -> Self {
    Self { number: self.number + other.number }
  }
}

fn main() {
  let a1 = MyStruct { number: 1 };
  let a2 = MyStruct { number: 2 };
  let a3 = MyStruct { number: 3 };

  assert_eq!(a1 + a2, a3);
}
```

Note: I will call **Define Trait** the act of declaring
a new trait in Rust (`trait Add`).
**Implement Trait** is filling in the functions listed
in the trait for a specific type (`impl Add for MyStruct`).

# Defining a trait

A trait defines behavior.
Different types can share the same behavior.
Defining a trait **groups** behaviors that do one job.

Following the Rust Book: structs that hold different kinds of text.

- A `NewsArticle` struct holds a news story, and
- a `Tweet` struct can hold up to 280 characters plus metadata.

Now we want a crate named `aggregator`
that can show summaries of data stored on a `NewsArticle`
or a `Tweet`. We need a `summarize` method
on each instance. To define a trait, write `trait` and then
the trait name. Use `pub` if the trait is public.

```rust
pub trait Summary {
  fn summarize(&self) -> String;
}
```

Inside the braces, method signatures define the behavior:
`fn summarize(&self) -> String`. You can define the function body.
Or you can end the signature with `;`, which forces every type that
implements `trait Summary` to define its own,
because each type (`NewsArticle` or `Tweet`) summarizes differently. A trait can have many methods.

# Implementing a trait for a type

Now implement Summary's methods for each type.
Below, `struct NewsArticle` and `struct Tweet`,
and a `summarize` for each.

```rust
pub trait Summary {
  fn summarize(&self) -> String;
}

pub struct NewsArticle {
  pub headline: String,
  pub location: String,
  pub author: String,
  pub content: String,
}

impl Summary for NewsArticle {
  fn summarize(&self) -> String {
    format!("{}, by {} ({})", self.headline, self.author, self.location)
  }
}

pub struct Tweet {
  pub username: String,
  pub content: String,
  pub reply: bool,
  pub retweet: bool,
}

impl Summary for Tweet {
  fn summarize(&self) -> String {
    format!("{}: {}", self.username, self.content)
  }
}
```

Implementing a trait for a type looks like a normal `impl`,
except you add the **trait name** and the keyword `for` after `impl`.
Summary is now implemented for `NewsArticle` and `Tweet`.
Users of the crate can call the trait's methods like normal methods.
One difference: the trait has to be in the same scope as the type.
For example:

```rust
use aggregator::{Summary, Tweet}; // <-- same scope

fn main() {
  let tweet = Tweet {
    username: String::from("horse_ebooks"),
    content: String::from("of course, as you probably already know, people"),
    reply: false,
    retweet: false,
  };

  println!("1 new tweet: {}", tweet.summarize());
  // 1 new tweet: horse_ebooks: of course, as you probably already know, people
}
```

Rust Playground: [https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=dc563051aecebae4344776c06fb1b49d](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=dc563051aecebae4344776c06fb1b49d)

You can implement a trait for any other type, for example `Summary` for `Vec<T>` in the current crate's scope.

```rust
pub trait Summary {
  fn summarize(&self) -> String;
}

impl<T> Summary for Vec<T> {    // <-- local scope
  fn summarize(&self) -> String {
    format!("There are {} items in vec", self.len())
  }
}

fn main() {
  let vec = vec![1i32, 2i32];
  println!("{}", vec.summarize());
  // There are 2 items in vec
}
```

Rust Playground: [https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=dcaa812fab222ec0c713a38b066bda20](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=dcaa812fab222ec0c713a38b066bda20)

You cannot implement an external trait on an external type.
You cannot implement `Display` for `Vec<T>`, because
`Display` and `Vec<T>` are defined in the standard library,
not in the current crate. That rule avoids overlap and makes sure
nobody can break someone else's code, and the other way around.

# Default Implementations

Sometimes you want a default behavior so you do not have to fill in the body for every type:

```rust
pub trait Summary {
  fn summarize(&self) -> String {
    String::from("(Read more...)")
  }
}

pub struct NewsArticle {
  pub headline: String,
  pub location: String,
  pub author: String,
  pub content: String,
}

impl Summary for NewsArticle {}; // <-- sử dụng {}

fn main() {
  let article = NewsArticle { ... };
  println!("New article: {}", article.summarize());
  // New article: (Read more...)
}
```

# Traits as Parameters

Back to the Typescript example. With a trait you can define
a function that accepts several different types.
Put another way: you do not need to know the type.
You need to know which behaviors that type has.

```rust
fn notify(data: &impl Summary) {
  println!("News: {}", data.summarize());
}

fn main() {
  let news = NewsArticle {};
  notify(news);
}
```

Here, instead of knowing whether `data` is a `NewsArticle` or a `Tweet`,
you tell the Rust compiler that `notify` accepts any
**type that implements** `trait Summary`. Summary has `.summarize()`,
so you can call `.summary()` inside the function.

# Trait Bound

Another syntax for `&impl Summary` above
is a _trait bound_. You will see it a lot in the Rust docs:

```rust
pub fn notify<T: Summary>(item: &T) {
  println!("News: {}", item.summarize());
}
```

First declare the trait bound by naming
a generic type parameter, then `:`, inside `<` and `>`.
Read it as: `item` has generic type `T`, and `T` must `impl Summary`.

- `notify<T>(` declares the generic type `T`
- `notify<T: Summary>(` that generic type implements `trait Summary`

This syntax is longer and harder to read than `&impl Summary`, but look at this:

```rust
pub fn notify(item1: &impl Summary, item2: &impl Summary) {}  // (1)
pub fn notify<T: Summary>(item1: &T, item2: &T) {}            // (2)
```

A _trait bound_ lets you reuse `T`,
and it forces `item1` and `item2` to be the same type.
That is the only way to say both are `NewsArticle` or both are `Tweet`. (1) cannot do that.

# Specifying Multiple Trait Bounds with the + Syntax

Use `+` when generic `T` must implement several traits.
Say `item` must have both `Summary` and `Display`.

```rust
pub fn notify(item: &(impl Summary + Display)) {}
pub fn notify<T: Summary + Display>(item: &T) {}
```

# `where` Clauses

Sometimes you have many generic types, and each has many trait bounds,
and the signature is hard to read. Rust's `where` syntax lets you put the trait bounds
after the function signature. For example:

```rust
fn some_function<T: Display + Clone, U: Clone + Debug>(t: &T, u: &U) -> i32 {
```

With a `where` clause:

```rust
fn some_function<T, U>(t: &T, u: &U) -> i32
    where T: Display + Clone,
		  U: Clone + Debug,
{
```

# Returning Types that Implement Traits

You can also use `impl Trait` as a function's return type.

```rust
fn returns_summarizable() -> impl Summary {
    Tweet {
        username: String::from("horse_ebooks"),
        content: String::from("ahihi"),
        reply: false,
        retweet: false,
    }
}
```

Read it as: `returns_summarizable()` returns any type that `impl Summary`.
You can only return either `Tweet`
or `NewsArticle`, because of how the compiler implements this. The following does not compile:

```rust
fn returns_summarizable(switch: bool) -> impl Summary {
    if switch { NewsArticle {} }
			else { Tweet {} }
}
```

The Rust Book has a chapter for this: [Chapter 17: Using Trait Objects That Allow for Values of Different Types](https://doc.rust-lang.org/book/ch17-02-trait-objects.html#using-trait-objects-that-allow-for-values-of-different-types)

# Using Trait Bounds to Conditionally Implement Methods

You can conditionally implement a method for any type
that implements some other trait. This is easier with an example:

```rust
use std::fmt::Display;

struct Pair<T> {
  x: T,
  y: T,
}

impl<T> Pair<T> {
  fn new(x: T, y: T) -> Self {
    Self { x, y }
  }
}

impl<T: Display + PartialOrd> Pair<T> {
  fn cmp_display(&self) {
    if self.x >= self.y {
      println!("The largest member is x = {}", self.x);
    } else {
      println!("The largest member is y = {}", self.y);
    }
  }
}
```

`impl<T> Pair<T>` implements `new`, which returns `Pair<T>` where `T` is generic (any type).

`impl<T: Display + PartialOrd> Pair<T>` implements `cmp_display`
for every generic `T` that already implements `Display + PartialOrd`
(so you can use the behaviors of
`Display` (`println!("{}")`) and `PartialOrd` (`>`, `<`, and so on)).

# Blanket implementations

You can also conditionally implement a trait for any type
that already implements another trait. An implementation of a trait for
any type that satisfies a trait bound is a _blanket implementation_,
and the Rust standard library uses them widely.
A bit of a twist. Look at this.

Example: the `ToString` trait in the
[Rust standard library](https://doc.rust-lang.org/src/alloc/string.rs.html#2390)
is implemented for every type that implements `Display`.

```rust
impl<T: Display> ToString for T {
  // --snip--
}
```

That means any type with `impl Display` can use what `trait ToString` provides.

```rust
let s = 3.to_string(); // do 3 thoaỏa manãn Display
```

Because `3` already satisfies `impl Display for i32`.
([https://doc.rust-lang.org/std/fmt/trait.Display.html#impl-Display-11](https://doc.rust-lang.org/std/fmt/trait.Display.html#impl-Display-11))

# Trait Inheritance

```rust
pub trait B: A {}
```

This is not really _trait inheritance_. It is closer to "anything that implements `B` should also implement `A`". `A` and `B` are still two independent traits, so you still implement both.

```rust
impl B for Z {}
impl A for Z {}
```

Inheritance is not encouraged.

# Wrap-up

The compiler uses trait bounds to check that the types in your code have the right behavior.
In Python and other dynamically typed languages, you get a runtime error if you call a method
the type does not have or did not define.

Are you sure `a` below has `summarize()`?
Remember that Python 3 type hints only remind the programmer.

```python
# Python
func print_it(a: Union[NewsArticle, Tweet]):
  print(a.summarize())

print_it(1)
print_it("what")
```

Rust catches those errors at compile time and forces you to fix them before the program runs.
You do not write extra code to check behavior (or that a method exists)
before you use it at runtime. You get better performance without giving up the flexibility of generics.

Next: [Struct](/2022/02/rust-struct.html).
