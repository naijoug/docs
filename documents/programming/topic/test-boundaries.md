---
title: 单元测试与集成测试的边界
icon: lightbulb
index: true
---

分片上传在演示环境总能完成，用户换网络后却出现两份资料。先把“分片是否齐全”和“重复提交是否产生两份记录”拆成两个测试。

<!-- more -->

## 一个断言保护一条规则

纯函数接受文件大小、分片大小和接收清单，返回缺失编号。它适合在内存里反复验证边界。若它通过，只能说明对这些输入计算正确，还没有验证并发写入时的唯一性。

```python
def sizes(total, chunk):
    if total <= 0 or chunk <= 0:
        raise ValueError("invalid size")
    return [min(chunk, total-i) for i in range(0, total, chunk)]

assert sizes(16, 8) == [8, 8]
assert sizes(17, 8) == [8, 8, 1]
assert sum(sizes(7, 8)) == 7
```

## 给集成测试制造确定的竞争

让两个请求使用同一上传 ID，在提交前用同步点等到双方都准备好，再同时释放。等待两边完成后，从新的数据库连接核对只有一条资料记录和一个可见版本。最后丢弃首次成功响应再重试，检查返回原 ID。用独立临时目录和数据库隔离每次测试。

**自测**　把数据库换成永远返回成功的假对象，还能验证唯一约束吗？不能。保留快速函数测试，再用最小真实依赖验证跨边界行为。对照[上传协议](../../backend/service/resumable-upload.md)。
