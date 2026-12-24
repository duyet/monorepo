---
title: "Rust: Copy and Clone Traits"
description: "Some Rust types are simple: integers, floats, booleans (true and false), and char. They live on the stack because the compiler knows their exact size. They are called copy types. They are small and easy to copy, so the compiler always copies them when you pass them into a function."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

Some Rust types are simple,
including integers, floats, booleans (`true` and `false`), and `char`.
These simple types live on the stack because the compiler knows their exact size.
They are called **copy types**. They are small and easy to copy,
so the compiler always copies them when you pass them into a function.

How do you tell whether a type **implements Copy**?
Look at the Rust docs. For `char`:
[https://doc.rust-lang.org/std/primitive.char.html](https://doc.rust-lang.org/std/primitive.char.html)

![](/media/2022/02/duyet-copy-trait.png)

If you see:

- **Copy**: it is copied when you pass it into a function.
- **Display:** you can print it with `{}`.
- **Debug:** you can print it with `{:?}`.

```rust
fn prints_number(number: i32) {
  println!("{}", number);
}

fn main() {
  let my_number = 8;
  prints_number(my_number); // Prints 8. prints_number gets a copy of my_number
  prints_number(my_number); // Prints 8 again.
                            // No problem, because my_number is copy type!
}
```

Because `i32` is Copy, we can use `my_number` many times without borrowing with `&` the way you do for a struct.

# Clone trait

Read the docs for String: [https://doc.rust-lang.org/std/string/struct.String.html](https://doc.rust-lang.org/std/string/struct.String.html)

![](/media/2022/02/duyet-clone-trait.png)

String does not implement **Copy**. It implements **Clone**. Clone also copies the value, but it can take a lot of memory, and you have to call `.clone()` yourself. Rust will not clone for you.

```rust
fn prints_country(country_name: String) {
  println!("{}", country_name);
}

fn main() {
  let country = String::from("Duyet");
  prints_country(country);
  prints_country(country); // ⚠️
}
```

[(Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=61da0fb8c407d364a61520a22eacea40)

That fails. The compiler says `country` is a `String` and does not implement `Copy`, so `country` was moved into the function. You cannot use `country` after that.

```rust
error[E0382]: use of moved value: `country`
 --> src/main.rs:8:20
  |
6 | let country = String::from("Duyet");
  |     ------- move occurs because `country` has type `String`, which does not implement the `Copy` trait
7 | prints_country(country);
  |                ------- value moved here
8 | prints_country(country); // ⚠️
  |                ^^^^^^^ value used here after move

For more information about this error, try `rustc --explain E0382`.
```

Two ways out:

### (1) Use `.clone()`

```rust
fn prints_country(country_name: String) {
  println!("{}", country_name);
}

fn main() {
  let country = String::from("Duyet");
  prints_country(country.clone()); // <-- clone
  prints_country(country);
}
```

[(Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=f14599c873454b103cf461f692d11c59)

A String can be large, so `.copy()` uses a lot of memory. A `&` reference is faster when you can use one.

### (2) Use a `&` reference

```rust
fn prints_country(country_name: &String) {
  println!("{}", country_name);
}

fn main() {
  let country = String::from("Duyet");
  prints_country(&country);
  prints_country(&country);
}
```

[(Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=1d812389e8c3f1b365263441ef96c227)

# Bonus: String and &str

If you have a `String` and a `&` reference, Rust converts it to `&str` when you need that.

```rust
fn prints_country(country_name: &str) {
  println!("{}", country_name);
}

fn main() {
  let country = String::from("Duyet");
  prints_country(&country);
  prints_country(&country);
}
```

`&str` is a slightly awkward type.
It can be a string literal, `let s = "I am &str";`. In that case `s` is `&'static` because it is written straight into the binary. `&str` can also be a borrow of a `str` or a `String`.

# Bonus: uninitialized variable

A variable with no value is an uninitialized variable.

```rust
fn main() {
  let my_variable; // ⚠️
}
```

Rust will not compile that, and you cannot use `my_variable` until it is assigned. You can use that:

- Declare an uninitialized variable.
- Assign it inside another scope.
- Keep the value after you leave that scope.

```rust
fn main() {
  let my_number;
  {
    my_number = 100;
  }

  println!("{}", my_number);
}
```

Or a bit more involved:

```rust
fn loop_then_return(mut counter: i32) -> i32 {
  loop {
    counter += 1;
    if counter % 50 == 0 {
      break;
    }
  }
  counter
}

fn main() {
  let my_number;

  {
    // Pretend we need to have this code block
    let number = {
      // Pretend there is code here to make a number
      // Lots of code, and finally:
      57
    };

    my_number = loop_then_return(number);
  }

  println!("{}", my_number); // 100
}
```

[(Rust Playground)](https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&gist=7bc5309e397696c56cb0637caea005f2)
