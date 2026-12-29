---
title: 分片上传实验 · 三种客户端恢复同一次传输
icon: code
index: true
---

上传 19 字节，分成 8、8、3 三片。第二片写入成功但确认丢失。下面的三个客户端都用内存模拟服务端，不发送网络请求。练习目标是观察取消、重试和进度的变化。

<!-- more -->

## 先约定协议

每次重试沿用上传 ID 和分片序号，读取已确认的服务端清单。示例把单个会话的清单放在内存，省略传输层和文件校验。第 2 片第一次提交时先记录再报错，这比“发送前立刻失败”更能检验去重。重试最多一次。取消与确认丢失分别处理。

## Swift

用 `swift upload.swift` 执行。把可变清单交给 actor，任务取消后下一次检查会抛出异常。只有指定的确认错误可以触发重试。

```swift
enum Failure: Error { case lost }
actor Store {
    private var parts: [Int:Int] = [:]
    func send(_ id: Int, _ size: Int) throws {
        if parts[id] != nil { return }
        parts[id] = size
        if id == 2 { throw Failure.lost }
    }
    func total() -> Int { parts.values.reduce(0,+) }
}

let server = Store()
for (i, size) in [8, 8, 3].enumerated() {
    try Task.checkCancellation()
    do { try await server.send(i+1, size) }
    catch Failure.lost {
        try Task.checkCancellation()
        try await server.send(i+1, size)
    }
    print(await server.total())
}
```

## Dart

用 `dart upload.dart` 执行。调用方可以通过函数传入取消条件。这里每个分片串行等待确认，避免把重试次数加进已完成字节数。

```dart
class Lost implements Exception {}

Future<void> upload(bool Function() stopped) async {
  final saved = <int, int>{};
  Future<void> send(int id, int size) async {
    if (saved.containsKey(id)) return;
    saved[id] = size;
    if (id == 2) throw Lost();
  }
  for (final (i, size) in [8, 8, 3].indexed) {
    if (stopped()) return;
    try {
      await send(i+1, size);
    } on Lost {
      if (stopped()) return;
      await send(i+1, size);
    }
    print(saved.values.fold<int>(0, (a, b) => a+b));
  }
}
Future<void> main() => upload(() => false);
```

## TypeScript

用 `tsc --target ES2022 --strict upload.ts` 编译，执行 `node upload.js`。取消信号由调用方持有。真实网络层也需要监听同一信号。

```ts
class Lost extends Error {}
async function upload(signal: AbortSignal) {
  const saved = new Map<number, number>();
  async function send(id: number, size: number) {
    if (saved.has(id)) return;
    saved.set(id, size);
    if (id === 2) throw new Lost();
  }
  for (const [i, size] of [8, 8, 3].entries()) {
    signal.throwIfAborted();
    try { await send(i+1, size); }
    catch (e) {
      if (!(e instanceof Lost)) throw e;
      signal.throwIfAborted();
      await send(i+1, size);
    }
    console.log([...saved.values()].reduce((a, b) => a+b, 0));
  }
}
upload(new AbortController().signal);
```

## 验收和反例

三份代码依次打印 8、16、19。若把进度改为发送字节总量，第二片会计算两次，总量变成 27。若在报错后取消，本地最后一次显示为 8，远端已保存 16，下次必须先同步清单。

真实服务还应检查相同序号的内容是否一致，取消客户端等待并不会撤销服务端已完成的写入。继续读[最终确认](../../backend/service/resumable-upload.md)和[重试语义](error.md)。
