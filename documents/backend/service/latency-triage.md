---
title: 尾部延迟与线上故障定位
icon: lightbulb
index: true
---

平均耗时几乎没变，少数用户却连续等了五秒。先确认慢请求集中在哪一类操作，再决定是否需要回滚或限流。

<!-- more -->

## 亲手算一次分位点

采用最近秩定义，对升序样本取向上取整后的第 p×n 项。不同监控系统可能使用插值或直方图估计，比较时要采用相同口径。

```python
samples = [100] * 990 + [5000] * 10
def percentile(xs, p):
    return sorted(xs)[(len(xs) * p + 99) // 100 - 1]

assert sum(samples) / len(samples) == 149
assert percentile(samples, 99) == 100
assert sum(t > 2000 for t in samples) == 10
```

恰好 1% 的慢请求甚至没有改变这个定义下的 P99。分位点与超时请求计数可以互补。两个实例的 P99 不能直接平均得到整体 P99，应合并原始样本或相同边界的直方图。

## 一次排查的先后顺序

先按区域、版本和操作比较受影响比例，标记最近发布时刻。选一条慢请求和同条件的正常请求对照[关键路径](traces.md)。检查新增时间来自排队、远端重试还是实际计算。最后缩小变更范围，验证用户错误率、积压和资源是否同时恢复。

**自测**　若把超时从五秒降到一秒，平均耗时下降但用户失败更多，能否视为优化？需要同时核对[服务目标](service-signals.md)和成功率。

[延伸阅读 · 尾部延迟与线上故障定位](https://sre.google/workbook/alerting-on-slos/)
