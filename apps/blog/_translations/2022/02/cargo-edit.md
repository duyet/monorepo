---
title: "Rust: cargo-edit"
description: "cargo-edit extends cargo with dependency commands in the style of npm or yarn."
---

<div class="noti">The <a href="/tag/rust-tiếng-việt/">Rust in Vietnamese</a> series is part of the book <a href="https://rust-tieng-viet.github.io/?utm_source=blog.duyet.net&utm_medium=post&utm_campaign=launch_rust_tieng_viet" target="_blank"><strong>Rust Tiếng Việt</strong></a></div>

![](/media/2022/02/duyet-cargo-edit.png)

[`cargo-edit`](https://github.com/killercup/cargo-edit) extends `cargo` with a few dependency commands in the style of `npm` or `yarn`.

`cargo add` works like `npm install` or `yarn`. It installs packages so you do not edit `Cargo.toml` by hand. In Rust, "packages" are called "crates".

Commands cargo-edit adds:

- `cargo install`: like `npm install -g` or `yarn global add`
- [`cargo add`](https://github.com/killercup/cargo-edit#cargo-add): add the crate you need to `Cargo.toml`. You still run `cargo build` or `cargo check` to download and compile dependencies.
- [`cargo rm`](https://github.com/killercup/cargo-edit#cargo-rm): the reverse. Remove a dependency from `Cargo.toml`.
- [`cargo upgrade`](https://github.com/killercup/cargo-edit#cargo-upgrade): upgrade dependencies to the latest versions.
- [`cargo set-version`](https://github.com/killercup/cargo-edit#cargo-set-version): change the `version` field in `Cargo.toml`

# Install

To install `cargo-edit` on your OS, see the [install notes](https://github.com/killercup/cargo-edit#installation).

```bash
$ cargo install cargo-edit
```

# Examples

## `cargo add`

Add a dependency to `Cargo.toml`. If you do not pin a version, `cargo add` takes the latest one from [crates.io](https://crates.io/).

```bash
$ # Có version cụ thể
$ cargo add regex@0.1.41
$ # Thêm vào devDependency
$ cargo add regex --dev
$ # Tự lấy version từ [crates.io](http://crates.io) và thêm vào build dependency
$ cargo add gcc --build
$ # non-crates.io crate
$ cargo add local_experiment --path=lib/trial-and-error/
$ # non-crates.io crate; tự động tìm tên của crate đó
$ cargo add lib/trial-and-error/
$ # Features
$ cargo add clap --features derive
```

## `cargo rm`

The reverse of `add`.

```bash
$ # Remove a dependency
$ cargo rm regex
$ # Remove a development dependency
$ cargo rm regex --dev
$ # Remove a build dependency
$ cargo rm regex --build
```

## `cargo set-version`

```bash
# Set the version to the version 1.0.0
$ cargo set-version 1.0.0
# Bump the version to the next major
$ cargo set-version --bump major
# Bump version to the next minor
$ cargo set-version --bump minor
# Bump version to the next patch
$ cargo set-version --bump patch
```
