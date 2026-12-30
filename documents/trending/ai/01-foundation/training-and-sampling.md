---
title: 下一词元训练与生成采样
icon: robot
index: true
order: 4
---

知识库里写着“链接七天后过期”，模型却有时答成“三天”。先分清训练、推理和采样各自做的事，再判断调低温度能否解决问题。

<!-- more -->

## 为什么训练时能同时检查多个位置

假设一句话已经分成四个词元。把输入与目标错开一位，得到三个预测任务。

| 当前位置可见的输入 | 训练目标 |
| --- | --- |
| 链接 | 七天 |
| 链接、七天 | 后 |
| 链接、七天、后 | 过期 |

训练时已知整段序列，借助[因果遮罩](attention-transformer.md)可以并行计算各位置的预测，再根据目标词元的负对数概率汇总损失。若正确词元的概率从 0.2 升到 0.8，单位置损失从约 1.609 降到 0.223，单位为自然对数单位。优化器据此类训练信号更新参数。

生成时后续词元尚未确定。模型给出下一步的未归一化分数（logits），解码策略选出一个词元，把它加入序列后再算下一步。一次普通生成不会把用户新上传的手册永久写进模型参数。

## 固定分数，只改温度

设三个候选的分数依次为 2、1、0。以下只观察分布，暂不进行随机抽取。

```python
from math import exp

def probabilities(logits, temperature):
    if temperature <= 0:
        raise ValueError("这里仅计算正温度分布")
    largest = max(logits)
    z = [exp((x - largest) / temperature) for x in logits]
    return [round(x / sum(z), 3) for x in z]

assert probabilities([2, 1, 0], 1) == [0.665, 0.245, 0.09]
assert probabilities([2, 1, 0], 0.5) == [0.867, 0.117, 0.016]
```

温度降低，最高分候选更集中。贪心解码每次直接取最高分。Top-k 固定保留数量，Top-p 把候选按概率降序排列，取累计概率首次达到阈值的最短前缀，再归一化采样。在上例中，阈值 0.8 时，温度 1 留两个候选，温度 0.5 只留一个。

## 排查错误答案

先保存模型实际看到的资料版本和问题。若“三天”来自已过期的手册，修复[版本检索](../04-rag-eval/rag-chunking.md)。若正确证据已在上下文中，检查有没有相互冲突的条款，并重复采样记录失败频率。若最高分候选本身就是错误答案，降温反而让错误更稳定。

**自测**　在同一组分数上把三个值都加 100，概率是否变化？softmax 只依赖相对差值，结果不变。参考[生成策略](https://huggingface.co/docs/transformers/generation_strategies)和 [Nucleus Sampling](https://arxiv.org/abs/1904.09751)。
