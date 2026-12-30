---
title: 大模型基础与原理
icon: lightbulb
index: false
dir:
  text: 大模型基础与原理
  order: 1
---

这一阶段对应现代大语言模型（LLM）的技术地基（2017–2023）：从文本如何切分为 Token 和向量表示开始，理解 Transformer 自注意力机制、下一词元预训练与解码采样。

<!-- more -->

## 阅读顺序

1. [Token、分词与上下文预算](token-context-budget.md) — 为什么字数不等于 Token，以及如何计算真实上下文预算。
2. [Embedding 与相似度检索](embedding-similarity.md) — 语义如何映射为向量，点积与余弦相似度的差异。
3. [Transformer 与自注意力的计算过程](attention-transformer.md) — 用三位置示例手算 Q/K/V 注意力权重与输出。
4. [下一词元训练与生成采样](training-and-sampling.md) — 预训练目标与 temperature / top-p 等采样策略如何影响回答稳定性。

## 下一步

掌握生成与表示原理后，进入 [推理优化与部署](../02-inference/README.md) 了解首字延迟、KV Cache、成本路由和本地部署。
