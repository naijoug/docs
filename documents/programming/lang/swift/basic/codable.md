---
title: Codable
icon: hashtag

index: false

---

服务器返回的消息多了一个字段，旧客户端还能打开吗？先约定哪些字段必填，哪些允许缺失，再把这个约定写成解码测试。

<!-- more -->

## 同一份模型读写 JSON

`Decodable` 负责读入，`Encodable` 负责输出，`Codable` 同时具备两种能力。存储属性符合要求时，编译器可以合成实现。下面的模型用 `CodingKeys` 把接口的下划线命名映射到 Swift 属性。

```swift
import Foundation

struct Message: Codable, Equatable {
    let id: Int
    let senderID: String
    let note: String?

    enum CodingKeys: String, CodingKey {
        case id, note
        case senderID = "sender_id"
    }
}

let decoder = JSONDecoder()
let raw = Data(#"{"id":7,"sender_id":"u1","extra":true}"#.utf8)
let message = try decoder.decode(Message.self, from: raw)
assert(message.senderID == "u1" && message.note == nil)

let encoded = try JSONEncoder().encode(message)
let again = try decoder.decode(Message.self, from: encoded)
assert(again == message)

let broken = Data(#"{"id":"7","sender_id":"u1"}"#.utf8)
do {
    _ = try decoder.decode(Message.self, from: broken)
    fatalError("expected typeMismatch")
} catch DecodingError.typeMismatch(_, let context) {
    print(context.codingPath.map { $0.stringValue })
}
```

最后一段应输出 `["id"]`。先定位失败路径，随后检查服务端是否改变了类型。把整个解码包进 `try?` 后返回空数组，会把接口问题伪装成“暂无消息”。

## 用四种输入检查兼容性

| 改动 | 合成解码的结果 | 原因 |
| --- | --- | --- |
| 加上 `extra` | 成功 | 模型没有读取这个键 |
| 去掉 `sender_id` | `keyNotFound` | 必填字段缺失 |
| 把 `sender_id` 设为 `null` | `valueNotFound` | 非可选字符串不能接收空值 |
| 把 `note` 设为数字 | `typeMismatch` | 可选只允许缺失或空值，不放宽类型 |

需要容忍旧版本数据时，可在自定义 `init(from:)` 中为确实有默认语义的字段提供回退值。不要给身份标识随意补一个 0，否则不同的消息可能在[去重时](../../../../programmer/biz/im.md)被误合并。

**自测**　编辑备注时，缺少 `note` 表示保持原值，显式 `null` 表示清空。单用 `String?` 的合成解码能区分吗？两者都会得到 nil。可先用容器的 `contains` 判断键是否存在，再用 `decodeNil(forKey:)` 判断空值，分别建模为保持、清空和更新。模型往返相等也不代表原始 JSON 逐字节保留，未知字段已经丢弃。

参考 [Apple 自定义类型编解码](https://developer.apple.com/documentation/foundation/encoding-and-decoding-custom-types)。

## reference

- [Kodable](https://github.com/JARMourato/Kodable)
- [BetterCodable](https://github.com/marksands/BetterCodable)
