---
title: 系统调用与短读取
icon: lightbulb
index: true
---

文件头声明正文长度为 8 字节，第一次读取只拿到 3 字节。调用成功与一条业务消息完整到达是两个条件。

<!-- more -->

## 跟踪一次读取

应用通过库函数请求读数据，库可能先从用户态缓冲区取值。确实需要内核资源时才发起系统调用。内核根据描述符找到对象，检查状态并返回可用字节。进入内核并不必然切换线程，有数据就可能直接原路返回。

以普通阻塞字节流为例，每次要求正数个字节。读到 3 字节后还差 5，再读到 2 字节还差 3。若此时读到 EOF，记录的是截断错误，不能把这 5 字节当成合法消息提交。

## 最小实验

```python
def exact(read, n):
    data = bytearray()
    while len(data) < n:
        part = read(n - len(data))
        if not part:
            raise EOFError(len(data))
        data.extend(part)
    return bytes(data)

parts = iter([b"abc", b"de", b"fgh"])
assert exact(lambda n: next(parts), 8) == b"abcdefgh"
```

**自测**　非阻塞描述符暂时没有数据怎么办？应识别“稍后重试”的返回状态，等待可读事件。上述函数只约定空字节表示流结束，不能直接照搬到非阻塞或数据报协议。

[延伸阅读 · 系统调用与短读取](https://man7.org/linux/man-pages/man2/read.2.html)
