---
title: JavaScript 事件循环与请求乱序
icon: code
index: true
---

给列表刷新函数加了 await，用户却仍会看到上一页的数据。执行顺序分为两层，事件循环决定回调何时有机会运行，应用决定这个结果是否还有效。

<!-- more -->

## 先猜输出

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => {
  console.log("C");
  queueMicrotask(() => console.log("D"));
});
queueMicrotask(() => console.log("E"));
console.log("F");
```

| 时刻 | 输出 | 等待中的微任务 |
| --- | --- | --- |
| 当前脚本结束 | A、F | C、E |
| 第一个微任务结束 | C | E、D |
| 微任务队列清空 | E、D | 空 |
| 定时器任务执行 | B | 空 |

浏览器在任务结束等时机执行微任务检查点，期间追加的微任务也会被处理。定时器的 0 表示没有额外要求的等待时间，无法抢占当前脚本。大量递归微任务会推迟处理输入和渲染。把计算包进一个已兑现的 Promise 也可能继续占用主线程。

## 手动决定两个请求谁先返回

```js
let version = 0;
let visible;
async function show(result) {
  const ticket = ++version;
  const data = await result;
  if (ticket === version) visible = data;
}

let finishA;
const a = show(new Promise(resolve => { finishA = resolve; }));
const b = show(Promise.resolve("B"));
finishA("A");
Promise.all([a, b]).then(() => console.assert(visible === "B"));
```

先选 A、后选 B。B 的继续执行已入队，随后才完成 A。删除编号判断，页面最后会显示 A。真实请求的失败分支和 finally 里的加载标志也应受同一条件约束。

**自测**　若两个请求属于两个独立列表，还能复用同一个全局版本号吗？每个列表都应拥有自己的版本。继续读 [MDN 微任务](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide) 和[浏览器渲染](../../../../frontend/web/topic/browser.md)。
