---
title: Swift API 命名与代码审查
icon: hashtag

index: true

---

先把调用代码写出来。读到 `update(7, true)` 时，很难判断 7 是消息编号还是未读数，也很难知道 true 控制什么行为。

<!-- more -->

## 用类型和标签约束调用

把“设置读到哪里”写成一个有业务含义的动作。读进度只向前移动，返回值说明本次是否推进。这里允许页面忽略返回值，批量同步仍可用它决定是否写盘。

```swift
struct ReadingProgress {
    private(set) var lastRead = 0

    @discardableResult
    mutating func markRead(through sequence: Int) -> Bool {
        guard sequence > lastRead else { return false }
        lastRead = sequence
        return true
    }
}

var progress = ReadingProgress()
let advanced = progress.markRead(through: 7)
let stale = progress.markRead(through: 4)
assert(advanced && !stale && progress.lastRead == 7)
```

`private(set)` 使外部代码不能绕过检查回写旧进度。若业务要求“强制标为未读”，单独建模该动作，避免一个布尔参数让原来的单调约束失效。

## 分层检查

| 检查者 | 关注的问题 | 例子 |
| --- | --- | --- |
| 格式化工具 | 排版是否统一 | 缩进、换行、空格 |
| 静态检查 | 是否触发团队约定 | 命名、冗长函数、强制解包 |
| 代码审查和测试 | 行为是否符合产品语义 | 旧设备上报、重复上报、账号切换 |

**自测**　把同一个进度对象复用于两个会话，A 已读到 100，B 读到 3 会怎样？应按账号和会话分别保存进度。格式检查无法发现这类问题。

对照 [Swift API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/) 和[即时通讯](../../../../programmer/biz/im.md)。

## lint

- [SwiftLint](https://github.com/realm/SwiftLint)
- [SwiftFormat](https://github.com/nicklockwood/SwiftFormat)
