---
title: React 状态快照与更新队列
icon: hashtag

index: true

---

点击一次“读两条”，未读数却只减少一条。每次渲染创建的事件处理函数读取的是那次渲染的状态快照。连续提交两次基于同一旧值的替换，第二次仍然是同一个值。

<!-- more -->

## 用一组输入比较两种写法

```jsx
import { useState } from 'react';

export default function Inbox() {
  const [count, setCount] = useState(3);
  function readTwo() {
    setCount(n => Math.max(0, n - 1));
    setCount(n => Math.max(0, n - 1));
  }
  return (
    <section>
      <output>{count}</output>
      <button onClick={readTwo}>读两条</button>
      <button onClick={() => setCount(3)}>重置</button>
    </section>
  );
}
```

| 第一次点击时队列中的操作 | 第一步后 | 第二步后 |
| --- | --- | --- |
| 两次 `setCount(count - 1)` | 替换为 2 | 再替换为 2 |
| 两次函数式更新 | 3 变 2 | 2 变 1 |
| 先替换为 0，再加一 | 0 | 1 |

更新函数应保持纯粹。不要在其中调用“标记已读”接口，避免重复执行产生额外写入。若同一条消息可能重复送达，还要按消息 ID 去重，函数式更新只解决读取旧快照的问题。

## 什么应该放进 Effect

从消息列表计算未读数，可以在渲染时直接推导。点击产生的写请求放在事件处理函数。订阅当前会话的外部消息流，才需要在 Effect 中按会话 ID 建立连接并返回清理函数。切换会话时停止旧订阅，卸载时释放资源。

**自测**　从 3 开始点击两次“读两条”，预期为 1、0。再重置应回到 3。若开发环境出现两份订阅，先检查清理能否完整撤销上一次建立的连接。

参考 [React 连续更新](https://react.dev/learn/queueing-a-series-of-state-updates)和[同步外部系统](https://react.dev/learn/synchronizing-with-effects)。

## catalog

- [React 基础](../react/)

## reference

- [React](https://react.dev) 👉🏻 [🐙](https://github.com/facebook/react)
- [React Router](https://reactrouter.com/) 👉🏻 [🐙](https://github.com/remix-run/react-router)
- [Next.js](https://nextjs.org/) 👉🏻 [🐙](https://github.com/vercel/next.js)
