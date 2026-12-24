---
title: "Rust Design Pattern: Strategy Pattern"
description: "The strategy design pattern splits a problem apart. It separates software modules through Dependency Inversion."
---

The [Rust in Vietnamese](/tag/rust-tiếng-việt/) series is part of the book [**Rust Tiếng Việt**](https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet).

Strategy is one of the [patterns](/tag/rust-design-patterns) in the [**Behavioural Patterns**](/tag/behavioural-patterns) group.

- Behavioural Patterns
  - [**Strategy Design Pattern**](/2021/12/rust-strategy-design-pattern.html)
  - [Command Design Pattern](/2022/02/rust-command-design-pattern.html)
- [Creational Patterns](/tag/creational-patterns)
- [Structural Patterns](/tag/structural-patterns)

The [strategy design pattern](https://en.wikipedia.org/wiki/Strategy_pattern) splits a problem apart.
It separates software modules through [Dependency Inversion](https://en.wikipedia.org/wiki/Dependency_inversion_principle).
The idea is to define only the skeleton at the abstract level, and split the
implementation of the logic into pieces. A client can implement some methods its own way and still keep
the shape of the original workflow. The abstract class does not depend on the implementation of the
derived class, but the derived class has to follow the abstract class's contract. That is why it is called Dependency Inversion.

I keep seeing this pattern in Rust projects.

Say we have a `struct Data` and a few methods that generate
several formats (`JSON`, `YAML`, plain text, and so on).
Each format here is a strategy.

```rust
use std::collections::HashMap;

type Data = HashMap<String, u32>;

impl Data {
  fn generate(&self, format: &str) {
    match format {
      "json" => { ... }
      "yaml" => { ... }
      "text" => { ... }
      _      => { ... }
    }
  }
}
```

Things change, and you cannot guess which formats the program
will grow later (`JSONLine`, `CSV`, `Parquet`, and so on).

Designed with the strategy pattern:

```rust
use std::collections::HashMap;

// Data
type Data = HashMap<String, u32>;
impl Data {
  // f: T chap nhan moi struct co impl Formatter
  fn generate<T: Formatter>(f: T) -> String {
    f.format(&self)
  }
}

// Formatter
trait Formatter {
  fn format(&self, data: &Data) -> String;
}

// Formatter -> Json
struct Json;
impl Formatter for Json {
  fn format(&self, data: &Data) -> String {
    // res = { "a": 1, "b": 2. /// }
    res
  }
}

// Formatter -> Text
struct Text;
impl Formatter for Text {
  fn format(&self, data: &Data) -> String {
    // res = "a = 1, b = 2, ..."
    res
  }
}

fn main() {
  let mut data = Data::new();
  data.insert("a".to_string(), 1);
  data.insert("b".to_string(), 2);

  let s = data.generate(Text);
  assert!(s.contains("a = b, b = 2"));

  let s = data.generate(Json);
  assert!(s.contains(r#"{"a":1, "b":2}"#));
}
```

`Data::generate` does not care how
`f: T` is implemented. It only needs a type that implements `trait Formatter` and has a `format` method.

The **downside** is that each strategy needs at least one module,
so the module count grows with the number of strategies.
Too many strategies means the user has to know how they differ.

The **upside** is that we can split `Json`, `Text`, and the rest into smaller problems (strategies), as in the example above.

In the example the strategies sit in one file.
In practice people usually put them in separate modules, or one file per strategy
(`formatter::json`, `formatter::csv`, and so on). That split also lets you use compiler feature flags.

If you are publishing a `crate`, a user of the crate above can add their own `Formatter`:

```rust
use crate::example::{Data, Formatter};

struct CustomFormatter;

impl Formatter for CustomFormatter {
  fn format(&self, data: &Data) -> String {
    ...
  }
}
```

`serde` is a good example of the `Strategy` pattern. It allows
[full customization](https://serde.rs/custom-serialization.html) of serialization
behavior by implementing the `Serialize` and `Deserialize` traits for your own types.
