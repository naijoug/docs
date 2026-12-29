---
title: GCD
icon: hashtag

index: false

---

连续提交两次异步写入，再同步读取，能否看到两个结果？关键在于工作提交给哪个队列，以及读取排在谁后面。

<!-- more -->

## 分清提交方式与执行顺序

| 问题 | 选项 | 可以推导出的保证 |
| --- | --- | --- |
| 调用方什么时候继续？ | `sync` / `async` | 同步等待工作完成，异步允许先返回 |
| 同一队列的任务能否重叠？ | 串行 / 并发 | 串行逐项完成，并发任务完成顺序可能变化 |
| 在哪里更新界面？ | 主队列 | 主队列串行地在主线程执行任务 |

普通串行队列可以在不同时间使用不同的系统线程。提交十个异步任务，也不能据此推算会创建多少个线程。

## 用三个任务做一次可预测的实验

```swift
import Dispatch

let queue = DispatchQueue(label: "lesson.messages")
queue.async { print("A") }
queue.async { print("B") }
queue.sync { print("C") }
print("D")
```

把代码保存为 `order.swift`，运行 `swift order.swift`。同一个调用者先后提交 A、B、C，串行队列逐项执行。C 完成后同步调用才返回，所以输出为 A、B、C、D。

把 C 的提交改成 `async`，D 就可能出现在 C 之前。命令行程序还可能在待执行任务结束前退出。若只把队列改为并发，C 完成仍先于 D，但不能据此认定 A 和 B 已完成。要等待一组任务，可用 `DispatchGroup` 跟踪它们，结束后用 `notify` 提交更新。

## 看懂死锁

假设主队列执行按钮回调，回调又要求 `DispatchQueue.main.sync` 完成一次刷新。当前任务等刷新，刷新却必须等当前任务退出才能开始。运行时可能直接检测到错误并终止程序。已经在主线程且符合界面访问要求时可直接刷新。

另一个常见环路是主线程同步等待工作队列，工作队列又同步等待主队列。把耗时操作安排在后台，完成后异步提交界面更新，主线程不再原地等待。若请求可能乱序完成，展示前要核对当前页面及请求标识。

**自测**　两个队列分别修改同一个数组，每个队列都是串行的，数组安全吗？两个队列之间仍可并发。让所有读写经过同一隔离机制，或把不可变快照交给另一个队列。

继续读 [DispatchQueue](https://developer.apple.com/documentation/dispatch/dispatchqueue)、[多线程](../../../../programming/topic/thread.md)和 [iOS 并发问答](../../../../interview/ios/0x10.thread.md)。

## reference

- [libdispatch](https://github.com/apple-oss-distributions/libdispatch)
