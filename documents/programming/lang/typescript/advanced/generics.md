---
title: TypeScript 泛型与键值约束
icon: code
index: true
---

同一条消息上，读取 title 应得到字符串，读取 unread 应得到数字。如果将返回类型统一写成二者的联合，调用方就丢失了字段名与字段值之间的关系。

<!-- more -->

## 让参数决定返回类型

```ts
function pick<T, K extends keyof T>(row: T, key: K): T[K] {
  return row[key];
}

const room = { title: "chat", unread: 3 };
const upper = pick(room, "title").toUpperCase();
const next = pick(room, "unread") + 1;
console.assert(upper === "CHAT" && next === 4);

// @ts-expect-error 对象中没有 count
pick(room, "count");
// @ts-expect-error title 的结果不能赋给数字
const wrong: number = pick(room, "title");
```

第一步由 row 推断 T。第二步 `keyof T` 给出可选键，K 只能从中选择。最后 `T[K]` 查出所选键的值类型。将示例保存为 `pick.ts`，运行 `tsc --strict --noEmit pick.ts`，两行预期错误成立时检查通过。若改坏签名使错误消失，注释本身会报错。

## 类型仍会变宽的情况

- 调用方只知道键是 title 或 unread，返回值就仍然是字符串或数字。先区分键，再分别调用可保留对应类型。
- 可选字段读取后包含 undefined。泛型不会替调用者补默认值。
- 后端传来任意字符串时，应先按允许列表验证。直接断言成 keyof 会掩盖拼写错误。

**自测**　加入可选字段 `note?: string` 后直接对读取结果调用 trim，为什么严格模式会阻止？字段缺失时没有字符串可操作。可以使用可选链，也可以在业务入口把缺失作为错误处理。

参考 [泛型约束](https://www.typescriptlang.org/docs/handbook/2/generics.html) 和[基础类型](../basic/0x01.guide.md)。
