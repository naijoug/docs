---
title: 编程语言
icon: code

index: false

---

<!-- more -->

先用[五种语言读同一份消息](../topic/language-comparison.md)比较字段缺失、空值和零。再按语言选择练习。

## 实战练习

- [Go 接口、协程与取消](go.md)
- [Rust 所有权、借用与并发](rust.md)

## catalog

- [Swift](swift/README.md) · [类型](swift/basic/0x01.guide.md) → [协议](swift/basic/0x02.object-oriented.md) → [并发](swift/advanced/concurrency.md) → [命名](swift/advanced/code-style.md)
- [Java](java/README.md)
- [Python](python/README.md) · [对象](python/basic/0x02.object-oriented.md) → [模块](python/basic/0x03.module.md) → [文件](python/basic/0x04.io.md) → [异常](python/basic/0x05.error.md) → [异步](python/advanced/asyncio.md)
- [Dart](dart/README.md) · [序列化](dart/advanced/0x05.serializable.md) → [网络](dart/advanced/0x06.network.md) → [Web](dart/advanced/0x07.web.md)
- [JavaScript](javascript/README.md) · [类与原型](javascript/basic/0x02.object-oriented.md) → [空值](javascript/basic/javascript-x.md) → [事件循环](javascript/advanced/event-loop.md)
- [TypeScript](typescript/README.md) · [类型收窄](typescript/basic/0x01.guide.md) → [接口](typescript/basic/0x02.object-oriented.md) → [泛型](typescript/advanced/generics.md)

## `bit` vs `byte`

bit（比特）和byte（字节）是计算机数据存储的两个基本单位。

- `bit` : `Binary Digit` 的缩写，是二进制数字的简称，是数据传输和存储的最小单位，只能是 0 或 1 这两个值。

- `byte` : 由 8 个 `bit` 组成，是计算机中数据处理的基本单位。我们常说的内存大小、硬盘存储容量等，都是以 `byte` 及其倍数（例如KB，MB，GB，TB等）为单位的。

常见的十进制容量用 1000 进位，1 kB = 1000 B。二进制容量用 1024 进位，1 KiB = 1024 B，1 MiB = 1024 KiB，1 GiB = 1024 MiB。比较文件大小或估算带宽时，先确认单位是比特还是字节。
