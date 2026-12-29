---
title: Python 装饰器、生成器与资源管理
icon: code
index: true
---

按行处理几万条上传记录时，希望边读边统计，记录函数调用，并在解析失败时关闭输入。分别给装饰器、生成器和上下文管理器一个清晰职责。

<!-- more -->

## 一次失败实验

```python
from contextlib import contextmanager
from functools import wraps
from io import StringIO

events = []

def audit(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        events.append(fn.__name__)
        return fn(*args, **kwargs)
    return wrapped

@contextmanager
def source(text):
    stream = StringIO(text)
    try:
        yield stream
    finally:
        stream.close()
        events.append("closed")

@audit
def sizes(stream):
    for n, line in enumerate(stream, 1):
        size = int(line)
        if size < 0:
            raise ValueError(n)
        yield size

with source("8\n8\n3") as stream:
    assert sum(sizes(stream)) == 19
try:
    with source("8\n-3") as stream:
        sum(sizes(stream))
except ValueError as exc:
    assert exc.args == (2,)
assert events == ["sizes", "closed", "sizes", "closed"]
```

## 为什么计时可能接近零

装饰器包住 sizes 的调用时只拿到了生成器，真正读取发生在 next 或 sum 消费期间。若要测全程，在消费端计时。若把生成器带到 with 外面才消费，底层流已经关闭。

可以将 source 换成真实文件的上下文管理器，保持解析接口不变。项目中把纯解析、文件适配器与命令行入口分开，在隔离环境里运行单测。对多个独立来源的并发读取，再考虑[任务组](asyncio.md)，并为下游设置有界缓冲。

参见 [contextlib](https://docs.python.org/3/library/contextlib.html)。
