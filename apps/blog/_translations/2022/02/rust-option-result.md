---
title: "Rust: Option and Result"
description: "Rust introduces two generic enums, Option and Result, to deal with null pointer exceptions, exception data leaks, and similar problems."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>
<div class="toc">
  <p>In this post:</p>
  <ul>
    <li>
      <a href="#1-option">1. Option</a>
      <ul>
        <li><a href="#how-to-use-option">How to use Option</a></li>
        <li><a href="#unwrap">.unwrap()</a></li>
        <li><a href="#expect">.expect()</a></li>
        <li><a href="#unwrap_or">.unwrap_or()</a></li>
        <li><a href="#unwrap_or_default">.unwrap_or_default()</a></li>
        <li><a href="#ok_or">.ok_or()</a></li>
        <li><a href="#match">match</a></li>
      </ul>
    </li>
    <li>
      <a href="#2-result">2. Result</a>
      <ul>
        <li><a href="#unwrap-1">.unwrap()</a></li>
        <li><a href="#expect-1">.expect()</a></li>
      </ul>
    </li>
    <li>
      <a href="#3-convert-result-to-option">3. Convert Result to Option</a>
    </li>
    <li>
      <a href="#4-the--operator">4. The ? operator</a>
    </li>
  </ul>
</div>

Many languages use `null`, `nil`, or `undefined` for empty or missing values, and `Exception` for errors. Rust drops both, to avoid common bugs like **null pointer exceptions** or **leaking sensitive data through exceptions**. Instead, Rust introduces two generic enums, `Option` and `Result`, for those problems.

# 1. Option

In most C-family languages (C, C#, Java, and so on), to say something failed or no value matched, we usually return a _"special"_ value. Javascript's `indexOf()` scans an array for an element and returns its index. It returns `-1` if the element is missing.

That leads to code like this:

```typescript
let sentence = 'The fox jumps over the dog'
let index = sentence.indexOf('fox')

if (index > -1) {
  let result = sentence.substr(index)
  console.log(result)
}
```

`-1` is a special case you have to handle. Have you ever made the silly mistake of thinking the special value was `0`?

```typescript
if (index > 0) {
  // 3000 days of debugging
}
```

`""`, `null`, and `None` are the same kind of special case. Heard of **[Null References: The Billion Dollar Mistake](https://www.infoq.com/presentations/Null-References-The-Billion-Dollar-Mistake-Tony-Hoare/)**?

The basic problem is nothing stops you from **forgetting**
to handle every special value, or from the program returning a special value you did not expect.
You can _accidentally_ crash the program with a small bug, anywhere, at any time.

Rust does this better, with just `Option`.

An optional value either carries something, **Some(something)**, or carries nothing (**None**).

```rust
// An output can have either Some value or no value/ None.
enum Option<T> { // T is a generic and it can contain any type of value.
  Some(T),
  None,
}
```

By design, you never get the value you want unless you handle
the cases `Option` can be, `None` included.
The compiler enforces that. Forget the check and the code does not compile.

```rust
let sentence = "The fox jumps over the dog";
let index = sentence.find("fox");

if let Some(fox) = index {
  let words_after_fox = &sentence[fox..];
  println!("{}", words_after_fox);
}
```

[(Rust Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2018&gist=8d3d53cae73b642797337b6e1b01e58b)

## **How to use Option**

Option is in the standard library. It is in the [prelude](https://learning-rust.github.io/docs/d7.std_primitives_and_preludes.html#Preludes), so you do not import it. Besides the [Option](https://doc.rust-lang.org/std/option/enum.Option.html) enum, its variants are also in the prelude: [Some](https://doc.rust-lang.org/std/option/enum.Option.html#variant.Some) and [None](https://doc.rust-lang.org/std/option/enum.Option.html#variant.None).

Say we have a function that divides two numbers. Sometimes there is no result. Use Some like this:

```rust
fn divide(numerator: f64, denominator: f64) -> Option<f64> {
  if denominator == 0.0 {
    None
  } else {
    Some(numerator / denominator)
  }
}

fn main() {
  // The return value of the function is an option
  let result = divide(2.0, 3.0);

  // Pattern match to retrieve the value
  match result {
    // The division was valid
    Some(x) => println!("Result: {}", x),
    // The division was invalid
    None    => println!("Cannot divide by 0"),
  }
}
```

You usually use `match` to catch the returned value (`Some` or `None`).

You will run into a lot of methods for handling an `Option`.

Option method overview: [https://doc.rust-lang.org/std/option/#method-overview](https://doc.rust-lang.org/std/option/#method-overview)

### `.unwrap()`

Returns the value inside `Some`. If the value is None, the program can panic.

```rust
let x = Some("air");
assert_eq!(x.unwrap(), "air");

let x: Option<&str> = None;
assert_eq!(x.unwrap(), "air"); // panic!
```

### `.expect()`

Like `.unwrap()`, but if it panics Rust includes your message.

```rust
let x: Option<&str> = None;
x.expect("fruits are healthy"); // panics: `fruits are healthy`
```

### `.unwrap_or()`

Returns the value inside `Some`. Otherwise it returns the value in `or`.

```rust
assert_eq!(Some("car").unwrap_or("bike"), "car");
```

### `.unwrap_or_default()`

Returns the value inside `Some`. Otherwise it returns the [default](https://doc.rust-lang.org/std/default/trait.Default.html#tymethod.default).

```rust
let good_year_from_input = "1909";
let bad_year_from_input = "190blarg";
let good_year = good_year_from_input.parse().ok().unwrap_or_default();
let bad_year = bad_year_from_input.parse().ok().unwrap_or_default();

assert_eq!(1909, good_year);
assert_eq!(0, bad_year);
```

### `.ok_or()`

Converts `Option<T>` to [`Result<T, E>`](https://doc.rust-lang.org/std/result/enum.Result.html),
mapping [`Some(v)`](https://doc.rust-lang.org/std/option/enum.Option.html#variant.Some)
to [`Ok(v)`](https://doc.rust-lang.org/std/result/enum.Result.html#variant.Ok)
and [`None`](https://doc.rust-lang.org/std/option/enum.Option.html#variant.None)
to [`Err(err)`](https://doc.rust-lang.org/std/result/enum.Result.html#variant.Err).

```rust
let x = Some("foo");
assert_eq!(x.ok_or(0), Ok("foo"));
```

### `match`

Pattern matching makes the code easier to read.

```rust
fn get_name(who: Option<String>) -> String {
  match who {
    Some(name) => format!("Hello {}", name),
    None       => "Who are you?".to_string(),
  }
}

get_name(Some("duyet"));
```

# 2. Result

Same idea as `Option`. A function's **`Result`** usually has two cases:

- success (**`Ok`**) and the result
- or failure (**`Err`**) and the error

```rust
enum Result<T, E> {
  Ok(T),
  Err(E),
}
```

Example:

```rust
fn get_age(who: &str) -> Result<i8, &str> {
  if who == "duyet" {
    Ok(18)
  } else {
    Err("unknown")
  }
}

fn main() -> Result<(), &'static str> {
  let who = "duyet";

  match get_age(who) {
    Ok(age)  => println!("{} is {}", who, age),
    Err(err) => println!("Err: {}", err),
  }

  Ok(())
}
```

[(Rust Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=3628b261807f0c18481f516f82e8694e)

`main()` can also return `Result<(), &'static str>`.

### `.unwrap()`

Same example with `.unwrap()`. Panic (crash) and stop the program on error.

```rust
fn main() -> Result<(), &'static str> {
  let who = "duyet";
  let age = get_age(who).unwrap();
  println!("{} is {}", who, age);

  Ok(())
}
```

[(Rust Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=c93551e94e040369d5874672495e3fc9)

### `.expect()`

Like `unwrap()`: panic (crash) and stop the program on error, with a message. Useful when you have too many unwraps and cannot tell which one panicked.

```rust
fn main() -> Result<(), &'static str> {
  let who = "ngan";
  let age = get_age(who).expect("could not get age");
  println!("{} is {}", who, age);

  Ok(())
}
```

[(Rust Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=1be3f135f1abeb6bc29d2bba5a99ccda)

Every other Result method is [here](https://doc.rust-lang.org/std/result/enum.Result.html).

# 3. Convert `Result` to `Option`

Sometimes you need to convert `Ok(v)` to `Some(v)`, or `Err(e)` to `Some(e)`.

```rust
// .ok(v) = Some(v)
let x: Result<u32, &str> = Ok(2);
assert_eq!(x.ok(), Some(2));

let x: Result<u32, &str> = Err("Nothing here");
assert_eq!(x.ok(), None);

// .err()
let x: Result<u32, &str> = Ok(2);
assert_eq!(x.err(), None);

let x: Result<u32, &str> = Err("Nothing here");
assert_eq!(x.err(), Some("Nothing here"));
```

# 4. The `?` operator

When too many functions return [Result](https://doc.rust-lang.org/std/result/enum.Result.html), handling Err gets tedious. The question-mark operator [?](https://doc.rust-lang.org/std/ops/trait.Try.html) stops the function right there and returns to the caller if the [Result](https://doc.rust-lang.org/std/result/enum.Result.html) at that spot is Err.

It replaces this:

```rust
use std::fs::File;
use std::io::prelude::*;
use std::io;

struct Info {
  name: String,
  age: i32,
  rating: i32,
}

fn write_info(info: &Info) -> io::Result<()> {
  // Early return on error
  let mut file = match File::create("my_best_friends.txt") {
    Err(e) => return Err(e),
    Ok(f) => f,
  };
  if let Err(e) = file.write_all(format!("name: {}\n", info.name).as_bytes()) {
    return Err(e)
  }
  if let Err(e) = file.write_all(format!("age: {}\n", info.age).as_bytes()) {
    return Err(e)
  }
  if let Err(e) = file.write_all(format!("rating: {}\n", info.rating).as_bytes()) {
    return Err(e)
  }
  Ok(())
}
```

with this:

```rust
use std::fs::File;
use std::io::prelude::*;
use std::io;

struct Info {
  name: String,
  age: i32,
  rating: i32,
}

fn write_info(info: &Info) -> io::Result<()> {
  let mut file = File::create("my_best_friends.txt")?;
  // Early return on error
  file.write_all(format!("name: {}\n", info.name).as_bytes())?;
  file.write_all(format!("age: {}\n", info.age).as_bytes())?;
  file.write_all(format!("rating: {}\n", info.rating).as_bytes())?;
  Ok(())
}
```

Much tighter.

The `?` operator unwraps an `Ok`, or returns the `Err` at the spot next to the operator.

`?` can only be used in a function whose return type is [Result](https://doc.rust-lang.org/std/result/enum.Result.html).
