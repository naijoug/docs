---
title: TypeScript 接口边界与类型映射
icon: code
index: true
---

一个上传接口有三种响应。成功必须有文件 ID，等待必须有重试间隔，失败必须有原因。把它们都声明成可选属性，会让调用者不得不反复猜测字段是否存在。

<!-- more -->

## 用判别联合建模

以下例子用映射类型派生每种状态的处理器，实际读入的 JSON 仍从 unknown 开始。在启用 strict 的项目中编译。

```ts
type Reply =
  | { kind: "ok"; id: string }
  | { kind: "wait"; seconds: number }
  | { kind: "error"; reason: string };

type Handlers = {
  [K in Reply["kind"]]: (value: Extract<Reply, {kind: K}>) => string
};

function parseReply(x: unknown): Reply {
  if (!x || typeof x !== "object" || !("kind" in x)) throw Error("shape");
  if (x.kind === "ok" && "id" in x && typeof x.id === "string" && x.id)
    return {kind: "ok", id: x.id};
  if (x.kind === "wait" && "seconds" in x && typeof x.seconds === "number"
      && Number.isFinite(x.seconds) && x.seconds >= 0)
    return {kind: "wait", seconds: x.seconds};
  if (x.kind === "error" && "reason" in x && typeof x.reason === "string")
    return {kind: "error", reason: x.reason};
  throw Error("fields");
}

const handlers: Handlers = {
  ok: x => x.id,
  wait: x => String(x.seconds),
  error: x => x.reason
};
function display(r: Reply): string {
  switch (r.kind) {
    case "ok": return handlers.ok(r);
    case "wait": return handlers.wait(r);
    case "error": return handlers.error(r);
  }
}
console.assert(display(parseReply({kind:"wait", seconds:0})) === "0");
```

## 让两种失败都可见

把 seconds 改为字符串，解析函数应抛出 fields。给 Reply 增加 cancelled 分支，编译器会指出映射表漏了一项，且 display 有路径未返回。前者检查运行时输入，后者在维护协议时检查代码覆盖。

在真实项目中把传输、解析、状态显示分别测试。超时和取消放在传输层，用户提示放到展示层，禁止把所有失败统一转成空对象。继续做[分片上传对照](../../../topic/upload-clients.md)。参考[映射类型](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)。
