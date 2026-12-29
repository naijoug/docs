---
title: Python asyncio 与任务生命周期
icon: code
index: true
---

一个页面要同时取会话标题和未读数。两份数据都到齐才能展示时，任务应一起完成或一起结束。若允许部分成功，错误策略要随之改变。

<!-- more -->

## 观察一个失败如何影响另一个任务

以下代码需要 Python 3.11 或更高版本。用 Event 确定另一个任务已开始，再制造失败，避免用固定延时猜测顺序。

```python
import asyncio

async def main():
    started = asyncio.Event()
    stopped = asyncio.Event()

    async def load_title():
        started.set()
        try:
            await asyncio.Event().wait()
        finally:
            stopped.set()

    async def load_count():
        await started.wait()
        raise ValueError("invalid unread")

    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(load_title())
            group.create_task(load_count())
    except* ValueError as errors:
        print(len(errors.exceptions))
    assert stopped.is_set()

asyncio.run(main())
```

输出 1。标题任务挂起，计数任务抛出异常，任务组请求取消仍在运行的兄弟任务，等待它们清理后再传播异常组。`except*` 匹配其中相应的异常，未匹配的部分继续传播。

## 什么时候不该绑在一起

若角标失败仍要显示标题，可以在计数任务内部只处理预期的数据异常，返回明确的“未知”状态。若是用户离开页面导致的取消，完成必要清理后继续传播取消，避免让上层误判为成功。

**自测**　把标题任务改成没有 await 的长时间纯计算，计数任务能及时取消它吗？事件循环必须先获得运行机会。异步函数不会自动把同步计算移到其他执行单元。对照 [JavaScript 事件循环](../../javascript/advanced/event-loop.md)和 [Python 任务组](https://docs.python.org/3/library/asyncio-task.html)。
