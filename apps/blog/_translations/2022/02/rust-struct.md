---
title: "Rust: Struct"
description: "Structs show up everywhere in Rust. A struct is how you define your own data type."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

Structs show up everywhere in Rust. A struct is how you define your own data type.

Struct names are usually `UpperCamelCase`. Name one in lowercase and the compiler tells you immediately.

```bash
warning: type `duyet_struct` should have an upper camel case name
 --> src/main.rs:1:8
  |
1 | struct duyet_struct;
  |        ^^^^^^^^^^^^ help: convert the identifier to upper camel case: `DuyetStruct`
  |
  = note: `#[warn(non_camel_case_types)]` on by default
```

There are 3 kinds of struct:

# Unit struct

A unit struct is a struct with nothing in it:

```rust
struct FileDirectory;
fn main() {}
```

# Tuple struct

A tuple struct is also called an unnamed struct. You only declare the types. You do not name the fields.

```rust
struct Colour(u8, u8, u8);

fn main() {
  let my_colour = Colour(50, 0, 50); // Make a colour out of RGB (red, green, blue)

  println!("The first part of the colour is: {}", my_colour.0);
  println!("The second part of the colour is: {}", my_colour.1);
}

// The first part of the colour is: 50
// The second part of the colour is: 0
```

# Named struct

This is the common one. You name the fields inside `{}`.

```rust
struct Colour(u8, u8, u8); // Declare the same Colour tuple struct

struct SizeAndColour {
  size: u32,
  colour: Colour, // And we put it in our new named struct
			  // The last comma is optional, but recommended
}

fn main() {
  let colour = Colour(50, 0, 50);

  let size_and_colour = SizeAndColour {
    size: 150,
    colour: colour
  };
}
```

`colour: colour` can be shortened to:

```rust
let size_and_colour = SizeAndColour {
  size: 150,
  colour
};
```

Next: [Trait](/2022/02/rust-trait.html).
