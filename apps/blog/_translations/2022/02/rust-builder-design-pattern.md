---
title: "Rust Design Pattern: Builder Pattern"
description: "The builder is extremely common in Rust compared with other languages, because Rust has no overloading."
---

The [Rust in Vietnamese](/tag/rust-tiếng-việt/) series is part of the book [**Rust Tiếng Việt**](https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet)

Builder is one of the [patterns](/tag/rust-design-patterns) in the **[Creational Patterns](/tag/creational-patterns)** group.

- Behavioural Patterns
- Creational Patterns
  - [**Builder Design Pattern**](/2022/02/rust-builder-design-pattern.html)
- Structural Patterns

# Rust Builder Design Pattern

Rust has no overloading, so you have to write a separate constructor
for every case, each with a different method name.
That gets painful when a struct has too many _fields_ or the _constructor_ is complicated.

```rust
impl Foo {
  pub fn new(a: String) -> Self {}
  pub fn new(a: String, b: String) -> Self {} // <-- không thể
  pub fn new(a: i32) -> Self {} // <-- không thể
}

// Thay vào đó
impl Foo {
  pub fn new(a: String) -> Self {}
  pub fn new_from_two(a: String, b: String) -> Self {}
  pub fn new_from_int(a: i32) -> Self {}
}
```

That is why the **builder** is extremely common in Rust compared with other languages.

A builder lets you construct an object by calling `build()`.

# Example

```rust
#[derive(Debug, PartialEq)]
pub struct Foo {
  // Lots of complicated fields.
  bar: String,
}

impl Foo {
  // This method will help users to discover the builder
  pub fn builder() -> FooBuilder {
    FooBuilder::default()
  }
}

#[derive(Default)]
pub struct FooBuilder {
  // Probably lots of optional fields.
  bar: String,
}

impl FooBuilder {
  pub fn new(/* ... */) -> FooBuilder {
    // Set the minimally required fields of Foo.
    FooBuilder {
      bar: "x".to_string(),
    }
  }

  pub fn name(mut self, bar: String) -> FooBuilder {
    // Set the name on the builder itself, and return the builder by value.
    self.bar = bar;
    self
  }

  // If we can get away with not consuming the Builder here, that is an
  // advantage. It means we can use the FooBuilder as a template for constructing
  // many Foos.
  pub fn build(self) -> Foo {
    // Create a Foo from the FooBuilder, applying all settings in FooBuilder
    // to Foo.
    Foo { bar: self.bar }
  }
}

#[test]
fn builder_test() {
  let foo = Foo { bar: "y".to_string() };
  let foo_from_builder = FooBuilder::new().name("y".to_string()).build();

  assert_eq!(foo, foo_from_builder);
}
```

# When to use it

Useful when you want several kinds of constructors, or when construction has side effects.

# Pros

- Keeps builder methods separate from the object's other methods.
- You do not have to write a pile of constructors when a struct has many fields or many ways to initialize an object.
- One-liner initialization: `FooBuilder::new().a().b().c().build()`

# Cons

More complicated than initializing the object directly, or than an object with a simple constructor.

# References

- [https://doc.rust-lang.org/1.0.0/style/ownership/builders.html](https://doc.rust-lang.org/1.0.0/style/ownership/builders.html)
- [derive_builder](https://crates.io/crates/derive_builder), a crate that generates the builder for you.
- [Builder pattern (wikipedia)](https://en.wikipedia.org/wiki/Builder_pattern)
