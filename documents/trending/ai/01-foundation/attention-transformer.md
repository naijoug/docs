---
title: Transformer 与自注意力的计算过程
icon: robot
index: true
order: 3
---

“手册上传失败，因为它太大了。”读到“它”时，模型可以从上下文中汇集哪些信息？用一个只有三个位置的注意力头算一遍，分清匹配分数、权重和真正被传递的值。

<!-- more -->

## 一个注意力头的三组向量

以常见的自回归解码器为例。每个位置的隐藏表示经过学习到的线性变换得到查询 Q、键 K 和值 V。当前位置的查询逐一与可见位置的键做点积，再除以键维度的平方根。经过 softmax 归一化后，用权重加权求和值向量。

为了手算，设键维度为 1，当前查询为 1。下表中的数字都是教学假设。

| 位置 | 键 | 值 | 对当前查询的分数 |
| --- | --- | --- | --- |
| 1 | 0 | (1,0) | 0 |
| 2 | 1 | (0,1) | 1 |
| 3 | 2 | (1,1) | 2 |

```python
from math import exp, isclose

scores = [0, 1, 2]
values = [(1, 0), (0, 1), (1, 1)]
weights = [exp(s - max(scores)) for s in scores]
weights = [w / sum(weights) for w in weights]
out = [sum(w * v[j] for w, v in zip(weights, values)) for j in range(2)]
assert isclose(sum(weights), 1)
print([round(x, 3) for x in weights], [round(x, 3) for x in out])
```

权重约为 `[0.090, 0.245, 0.665]`，输出约为 `[0.755, 0.910]`。减去最大分数不会改变比例，可以避免直接对很大的正数求指数。输出是三份值的组合。权重最大的位置不会被直接当作下一个词。

## 从单头到一层网络

多头注意力用多组投影并行计算，再拼接和投影回隐藏维度。典型 Transformer 块还包含逐位置的前馈网络、残差连接和归一化。位置信息使模型有机会区分相同词元的不同排列。不同实现的归一化位置、位置表示和注意力结构会有差异。

自回归模型使用因果遮罩。例如计算位置 2 时，位置 3 不可见。应先排除位置 3，再对剩余两项归一化，得到约 0.269 和 0.731。若先按三项归一化再直接把最后一项清零，剩余权重之和就小于 1。

**自测**　把第三个值改成 (0,0)，键保持不变。第三个位置仍然拿到最高权重，但对加权和贡献为零。因此不能仅凭一张注意力热图判断某条资料证明了答案。

原理参考 [Attention Is All You Need](https://arxiv.org/abs/1706.03762)。继续读[下一词元训练与采样](training-and-sampling.md)和 [KV Cache](../02-inference/prefill-kv-cache.md)。
