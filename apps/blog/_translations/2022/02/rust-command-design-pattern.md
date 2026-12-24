---
title: "Rust Design Pattern: Command Pattern"
description: "The basic idea of the Command pattern is to split actions into their own objects and call them through parameters."
---

The [Rust in Vietnamese](/tag/rust-tiếng-việt/) series is part of the book [**Rust Tiếng Việt**](https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet).

- **Behavioural Patterns**:
  - [Strategy Design Pattern](/2021/12/rust-strategy-design-pattern.html)
  - [**Command Design Pattern**](/2022/02/rust-command-design-pattern.html)
- [Creational Patterns](/tag/creational-patterns)
- [Structural Patterns](/tag/structural-patterns)

The basic idea of the [Command pattern](https://en.wikipedia.org/wiki/Command_pattern)
is to split actions into their own objects and call them through parameters.

# When to use it

Say you have a sequence of actions or transactions.
You want those actions or commands to run in a different order.
A command can be triggered by some event.
For example, the user clicks a button, or a data event arrives.
Commands can also be undone.
You store the sequence of executed commands,
and when the system hits a problem you recover by running each command again.

# Example

Define two database operations, `create table` and `add field`.
Each operation is a command. The commands can be undone, for example `drop table` and `drop field`.

When the user runs a database migration, each command executes in order.
When the user wants to roll back, every command is undone in reverse order.

# Approach 1: trait objects

Define a common trait for the command
with two operations, `exec` and `rollback`.
Each command struct implements that trait.

```rust
pub trait Migration {
  fn execute(&self) -> &str;
  fn rollback(&self) -> &str;
}

pub struct CreateTable;
impl Migration for CreateTable {
  fn execute(&self) -> &str {
    "create table"
  }
  fn rollback(&self) -> &str {
    "drop table"
  }
}

pub struct AddField;
impl Migration for AddField {
  fn execute(&self) -> &str {
    "add field"
  }
  fn rollback(&self) -> &str {
    "remove field"
  }
}

struct Schema {
  commands: Vec<Box<dyn Migration>>,
}

impl Schema {
  fn new() -> Self {
    Self { commands: vec![] }
  }

  fn add_migration(&mut self, cmd: Box<dyn Migration>) {
    self.commands.push(cmd);
  }

  fn execute(&self) -> Vec<&str> {
    self.commands.iter().map(|cmd| cmd.execute()).collect()
  }
  fn rollback(&self) -> Vec<&str> {
    self.commands
      .iter()
      .rev() // reverse iterator's direction
      .map(|cmd| cmd.rollback())
      .collect()
  }
}

fn main() {
  let mut schema = Schema::new();

  let cmd = Box::new(CreateTable);
  schema.add_migration(cmd);
  let cmd = Box::new(AddField);
  schema.add_migration(cmd);

  assert_eq!(vec!["create table", "add field"], schema.execute());
  assert_eq!(vec!["remove field", "drop table"], schema.rollback());
}
```

# Approach 2: function pointers

Another way: split each
command into a function and store the function pointer to run later.

```rust
type FnPtr = fn() -> String;

struct Command {
  execute: FnPtr,
  rollback: FnPtr,
}

struct Schema {
  commands: Vec<Command>,
}

impl Schema {
  fn new() -> Self {
    Self { commands: vec![] }
  }
  fn add_migration(&mut self, execute: FnPtr, rollback: FnPtr) {
    self.commands.push(Command { execute, rollback });
  }
  fn execute(&self) -> Vec<String> {
    self.commands.iter().map(|cmd| (cmd.execute)()).collect()
  }
  fn rollback(&self) -> Vec<String> {
    self.commands
      .iter()
      .rev()
      .map(|cmd| (cmd.rollback)())
      .collect()
  }
}

fn add_field() -> String {
  "add field".to_string()
}

fn remove_field() -> String {
  "remove field".to_string()
}

fn main() {
  let mut schema = Schema::new();
  schema.add_migration(|| "create table".to_string(), || "drop table".to_string());
  schema.add_migration(add_field, remove_field);

  assert_eq!(vec!["create table", "add field"], schema.execute());
  assert_eq!(vec!["remove field", "drop table"], schema.rollback());
}
```

# Approach 3: `Fn` trait objects

Instead of a command trait as in approach 1,
store every command that implements `trait Fn` in a vector.

```rust
type Migration<'a> = Box<dyn Fn() -> &'a str>;

struct Schema<'a> {
  executes: Vec<Migration<'a>>,
  rollbacks: Vec<Migration<'a>>,
}

impl<'a> Schema<'a> {
  fn new() -> Self {
    Self {
        executes: vec![],
        rollbacks: vec![],
    }
  }

  fn add_migration<E, R>(&mut self, execute: E, rollback: R)
  where
    E: Fn() -> &'a str + 'static,
    R: Fn() -> &'a str + 'static,
  {
    self.executes.push(Box::new(execute));
    self.rollbacks.push(Box::new(rollback));
  }

  fn execute(&self) -> Vec<&str> {
    self.executes.iter().map(|cmd| cmd()).collect()
  }

  fn rollback(&self) -> Vec<&str> {
    self.rollbacks.iter().rev().map(|cmd| cmd()).collect()
  }
}

fn add_field() -> &'static str {
  "add field"
}

fn remove_field() -> &'static str {
  "remove field"
}

fn main() {
  let mut schema = Schema::new();
  schema.add_migration(|| "create table", || "drop table");
  schema.add_migration(add_field, remove_field);

  assert_eq!(vec!["create table", "add field"], schema.execute());
  assert_eq!(vec!["remove field", "drop table"], schema.rollback());
}
```

# Discussion

In the examples above the commands are small,
so they are usually a function or a closure,
dropped straight into a Vec as a function pointer, then run in order.
In real code a command can be more complicated:
a struct with a pile of functions and variables
across modules. Then `trait` and `Box` from approach 1 work better.

# References

- [https://en.wikipedia.org/wiki/Command_pattern](https://en.wikipedia.org/wiki/Command_pattern)
- [https://web.archive.org/web/20210223131236/https://chercher.tech/rust/command-design-pattern-rust](https://web.archive.org/web/20210223131236/https://chercher.tech/rust/command-design-pattern-rust)
