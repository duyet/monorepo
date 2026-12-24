---
title: "Rust: FromStr Trait"
description: "FromStr is a trait for building an instance from a string in Rust. If you come from OOP, it is the equivalent of an abstract class."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

[FromStr](https://doc.rust-lang.org/std/str/trait.FromStr.html) is a trait for building an instance from a string in Rust.
If you come from OOP, it is the equivalent of an abstract class.

```rust
pub trait FromStr {
  type Err;
  fn from_str(s: &str) -> Result<Self, Self::Err>;
}
```

You usually do not call `from_str` yourself. It is used implicitly
through [parse](https://doc.rust-lang.org/nightly/std/primitive.str.html#method.parse)
on [str](https://doc.rust-lang.org/nightly/std/primitive.str.html). For example:

```rust
// Thay vì
let one = u32::from_str("1");

// thì sử dụng phương thức parse
let one: u32 = "1".parse().unwrap();
assert_eq!(1, one);

// parse() sử dụng turbofish ::<>
let two = "2".parse::<u32>();
assert_eq!(Ok(2), two);

let nope = "j".parse::<u32>();
assert!(nope.is_err());
```

`parse` is a general method, so you either annotate the type
as above or use the turbofish `::<>` so type inference
parses into the type you want.

# Parse str to Struct

You have a struct and you want to parse a `str` into it. Implement the `FromStr` trait.

```rust
use std::str::FromStr;
use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
struct Point {
  x: i32,
  y: i32
}

impl FromStr for Point {
  type Err = ParseIntError;

  fn from_str(s: &str) -> Result<Self, Self::Err> {
    let coords: Vec<&str> = s.trim_matches(|p| p == '(' || p == ')' )
                               .split(',')
                               .collect();

    let x_fromstr = coords[0].parse::<i32>()?;
    let y_fromstr = coords[1].parse::<i32>()?;

    Ok(Point { x: x_fromstr, y: y_fromstr })
  }
}

// Có nhiều cách
let p: Point = "(1,2)".parse();
let p = "(1,2)".parse::<Point>();
let p = Point::from_str("(1,2)");

assert_eq!(p.unwrap(), Point{ x: 1, y: 2} )
```

# Parse str to Enum

One thing that makes code easier to read and maintain: avoid stringly-typed APIs. For example:

```rust
fn print(color: &str, text: &str) { ... }
print("Foobar", "blue");
```

Use an enum instead:

```rust
enum Color { Red, Green, CornflowerBlue }

fn print(color: Color, text: &str) { ... }
print(Green, "duyet");
```

Also go easy on booleans. A boolean is really just:

```rust
enum bool { true, false }
```

Define your own enum for the context so the code reads better:

```rust
enum EnvVars { Clear, Inherit }
enum DisplayStyle { Color, Monochrome }
```

Implement the [std::str::FromStr](https://doc.rust-lang.org/std/str/trait.FromStr.html) trait like this:

```rust
use std::str::FromStr;

#[derive(Debug, PartialEq)]
enum Color {
  Red,
  Green,
  Blue
}

impl FromStr for Color {
  type Err = ();

  fn from_str(input: &str) -> Result<Color, Self::Err> {
    match input {
      "red"   => Ok(Color::Red),
      "green" => Ok(Color::Green),
      "blue"  => Ok(Color::Blue),
      _       => Err(()),
    }
  }
}

let c: Color = "red".parse().unwrap();
assert_eq!(c, Color::Red);
```

# References

- [https://doc.rust-lang.org/nightly/std/primitive.str.html#method.parse](https://doc.rust-lang.org/nightly/std/primitive.str.html#method.parse)
- [https://doc.rust-lang.org/nightly/std/str/trait.FromStr.html](https://doc.rust-lang.org/nightly/std/str/trait.FromStr.html)
