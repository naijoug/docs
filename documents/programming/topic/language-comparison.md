---
title: 五种语言读同一份消息
icon: code
index: true
---

给会话列表加一个未读角标。服务端可能没有返回未读数，也可能明确返回 0。先写下这两种状态应如何显示，再比较 Swift、Dart、JavaScript、TypeScript 和 Python。

<!-- more -->

## 先约定行为

假设上次同步得到 7。这次响应是局部更新，字段缺失表示沿用，显式空值表示未知，数字 0 表示已读完。字符串、布尔值和负数都应触发数据错误。

| 输入 | 新状态 | 如果处理错了 |
| --- | --- | --- |
| `{}` | 保留 7 | 部分更新清空了旧数据 |
| `{"unread":null}` | 未知 | 仍然显示过时的 7 |
| `{"unread":0}` | 0 | 用真假判断回退到 7 |
| `{"unread":"0"}` | 拒绝 | 客户端悄悄接受了另一种协议 |

## 五种语言各在哪里做判断

| 语言 | 先查字段是否存在 | 再检查值 | 容易忽略的细节 |
| --- | --- | --- | --- |
| [Swift](../lang/swift/basic/codable.md) | 解码容器的 `contains` | `decodeNil` 和 `decode` | 合成的可选属性会合并缺失与空值 |
| [Dart](../lang/dart/advanced/0x05.serializable.md) | `containsKey` | `is int` | 单独用方括号取值会得到两种来源的 null |
| [JavaScript](../lang/javascript/basic/javascript-x.md) | `Object.hasOwn` | `Number.isSafeInteger` | `0 \|\| 7` 得到 7 |
| [TypeScript](../lang/typescript/basic/0x01.guide.md) | 对外部数据先缩小类型范围 | 检查属性类型和取值 | 类型声明在运行时不会验证 JSON |
| [Python](../lang/python/basic/0x05.error.md) | `"unread" in patch` | `type(value) is int` | `bool` 是 `int` 的子类 |

## 在 Swift 中留下三种意图

对照另外四门语言的示例，Swift 可以先把 JSON 解成一次操作，再将操作应用到旧值。这样“保持”和“清空”即使暂时都显示为未知，也不会在解码时合并。

```swift
import Foundation

enum Patch: Decodable {
    case keep, clear, set(Int)
    enum Key: String, CodingKey { case unread }

    init(from decoder: Decoder) throws {
        let box = try decoder.container(keyedBy: Key.self)
        guard box.contains(.unread) else { self = .keep; return }
        if try box.decodeNil(forKey: .unread) { self = .clear; return }
        let n = try box.decode(Int.self, forKey: .unread)
        guard n >= 0 else {
            throw DecodingError.dataCorruptedError(
                forKey: .unread, in: box, debugDescription: "negative count")
        }
        self = .set(n)
    }
}

var current: Int? = 7
for raw in [#"{"unread":0}"#, "{}", #"{"unread":null}"#, #"{"unread":"0"}"#] {
    do {
        switch try JSONDecoder().decode(Patch.self, from: Data(raw.utf8)) {
        case .keep: break
        case .clear: current = nil
        case .set(let n): current = n
        }
    } catch {
        print("拒绝更新")
    }
    print(current.map { String($0) } ?? "未知")
}
```

这里用小整数比较行为。若字段需要表示很大的整数，要另外约定跨平台的表示范围和编码，避免 JavaScript 接收后丢失精度。

## 再把读取过程换成异步

| 任务 | 比较方法 | 要验证的现象 |
| --- | --- | --- |
| 用户切换会话 | [Swift actor](../lang/swift/advanced/concurrency.md) 与 [JavaScript 事件循环](../lang/javascript/advanced/event-loop.md) | A 先发后到，不能覆盖用户已选的 B |
| 并发取资料和未读数 | [Dart 网络](../lang/dart/advanced/0x06.network.md) 与 [Python 任务组](../lang/python/advanced/asyncio.md) | 一个请求失败，检查另一个是否仍在执行 |
| 让列表依赖可替换 | [Swift 协议](../lang/swift/basic/0x02.object-oriented.md) 与 [TypeScript 接口](../lang/typescript/basic/0x02.object-oriented.md) | 同一个消费者能否接入内存数据源 |

**练习**　先把未读数设为 7，依次送入 0、字段缺失、null、字符串 0。预期依次为 0、0、未知、报错且保留未知。再将“局部更新”改成“完整快照”。此时缺失字段是否还能沿用旧值？要重新定义快照契约，否则旧数据可能跨账号残留。
