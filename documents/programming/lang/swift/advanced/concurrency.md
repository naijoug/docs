---
title: Swift 并发与过期请求
icon: code
index: true
---

用户先打开 A，再打开 B。A 的响应最后到达。即使所有界面状态都由同一个 actor 管理，仍需要确认这次返回属于哪次选择。

<!-- more -->

## 挂起点前后，条件可能改变

actor 隔离内部可变状态。执行到可能挂起的 `await` 后，其他任务可以进入同一个 actor，修改当前选择。把操作拆成“发号”和“提交”两步，就能不靠随机延时复现乱序。

```swift
actor Selection {
    private var version = 0
    private(set) var title = ""

    func begin() -> Int {
        version += 1
        return version
    }

    func accept(_ value: String, for ticket: Int) {
        guard ticket == version else { return }
        title = value
    }
}

let selection = Selection()
let a = await selection.begin()
let b = await selection.begin()
await selection.accept("B", for: b)
await selection.accept("A", for: a)
let visible = await selection.title
assert(visible == "B")
```

这段 Swift 脚本手动控制完成顺序。真正发请求时，在 begin 之后等待网络结果，再带原编号调用 accept。校验与写入之间没有挂起点，否则仍可能被新选择插入。失败提示和加载状态也要校验同一编号。

## 取消与隔离分工

- `MainActor` 适合管理界面状态。长时间同步计算即使写在异步函数里，也可能占住主执行器。
- `Task.cancel()` 发出取消请求，耗时循环应定期检查取消。底层操作可能已经完成，版本校验仍有必要。
- 两份互不依赖且都要用到的数据可考虑 `async let`。若第二步依赖第一步返回的用户身份，就按顺序等待。

**自测**　按 A、B、A 连点三次，只判断会话 ID 能否识别最早的 A？两次 A 的 ID 相同，但任务编号不同。需要按操作区分。对照 [GCD](../../../../frontend/client/ios/advanced/dispatch.md) 的队列顺序和 [Swift 并发指南](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/)。
