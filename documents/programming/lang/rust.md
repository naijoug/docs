---
title: Rust 所有权、借用与并发
icon: code
index: true
---

上传清单既要交给统计函数，又要交给报告函数。若读取不需要取得所有权，借用切片可以避免转移整个向量。

<!-- more -->

## 借用输入，返回其中一段

保存为 `main.rs`，用 `rustc --edition=2021 main.rs` 编译运行。示例使用具备作用域线程的 Rust 工具链。

```rust
use std::thread;

fn largest<'a>(parts: &'a [u32]) -> Result<&'a u32, &'static str> {
    parts.iter().max().ok_or("empty")
}

fn main() {
    let parts = vec![8, 8, 3];
    let sum = thread::scope(|scope| {
        let first = scope.spawn(|| parts[..2].iter().sum::<u32>());
        let last = parts[2];
        first.join().expect("worker") + last
    });
    assert_eq!(sum, 19);
    assert_eq!(largest(&parts), Ok(&8));
    assert_eq!(largest(&[]), Err("empty"));
}
```

生命周期标注将返回引用与输入借用关联起来，不能让结果活得比原数据更久。这种单输入情形也可以省略显式标注。空输入返回可处理的 Err，线程异常则由示例的 expect 中止，两类失败要分别考虑。

## 试着让编译器拒绝一次修改

先把 parts 改成可变变量，保存 largest 返回的引用，随后执行 push，再使用之前的引用。只要借用仍在使用，编译器就会拒绝这次可能导致重新分配的修改。若只需要最大数值，用 copied 取得独立的 u32。

作用域线程在退出作用域前结束，因此可以借用外层数据。对共享写入，优先考虑把切片分成不重叠部分。参考[引用与借用](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html)与[作用域线程](https://doc.rust-lang.org/std/thread/fn.scope.html)。

## reference

- [Rust](https://www.rust-lang.org)
- [comprehensive-rust](https://github.com/google/comprehensive-rust)
    > This is the Rust course used by the Android team at Google. It provides you the material to quickly teach Rust.
    
------
