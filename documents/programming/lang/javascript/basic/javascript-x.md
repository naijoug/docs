---
title: JavaScript 常用语法与数据更新
icon: hashtag

index: true

---

新版语法最值得记住的是它改变了哪些判断。用同一份局部更新比较解构、可选链、空值合并和属性检查。

<!-- more -->

## ES6 (ES2015)

解构默认值只在读取到 undefined 时使用。`const { unread = 7 } = { unread: null }` 得到 null。对象解构只取出当前值，不能在字段改变后自动更新局部变量。模块导入绑定的区别见[模块化](0x03.module.md)。

## ES2020 与 ES2022

`?.` 在左侧为 null 或 undefined 时停止访问，`??` 只对这两个值应用默认值。再用 ES2022 的 `Object.hasOwn` 区分对象自己是否提供了字段。

```js
function applyPatch(previous, patch) {
  if (!Object.hasOwn(patch, "unread")) return previous;
  const value = patch.unread;
  if (value === null) return null;
  if (Number.isSafeInteger(value) && value >= 0) return value;
  throw new TypeError("invalid unread");
}

let value = 7;
for (const patch of [{unread: 0}, {}, {unread: null}]) {
  value = applyPatch(value, patch);
  console.log(value, value ?? "未知");
}
```

预期输出 `0 0`、`0 0`、`null 未知`。若把展示逻辑换成 `value || "未知"`，前两行也会显示未知。若把字段读取写成 `patch.unread ?? previous`，主动清空又会被忽略。

**自测**　将 `Object.create({unread: 9})` 传给函数。属性查询能沿[原型链](0x02.object-oriented.md)取到 9，`Object.hasOwn` 却返回 false，因此保留旧值。再用[五种语言对照](../../../topic/language-comparison.md)里的四组输入验证其他实现。
