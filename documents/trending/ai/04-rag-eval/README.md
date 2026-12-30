---
title: RAG 检索增强与评测
icon: database
index: false
dir:
  text: RAG 检索增强与评测
  order: 4
---

让通用模型回答私有且实时变化的知识，行业主流方案是检索增强生成（RAG）配合可重复评测（2023–2026）。这一阶段按数据链路依次覆盖分块与索引更新、混合检索与重排、错误归因评测以及可离线运行的排查实验。

<!-- more -->

## 阅读顺序

1. [RAG 分块、引用与索引更新](rag-chunking.md) — 文档切分、权限撤销和引用溯源的工程要点。
2. [关键词、向量召回与重排](hybrid-retrieval.md) — 稀疏检索与稠密向量如何互补，重排阶段的边界是什么。
3. [AI 问答评测与错误归因](answer-evaluation.md) — 区分召回缺失、证据误读和幻觉生成，建立稳定评测基线。
4. [离线检索实验 · 资料找对了，回答为何还会错](offline-rag-lab.md) — 无需联网和 API Key，本地用 Python 复现四类典型 RAG 错误。

## 上下衔接

- 前置：[提示词与上下文工程](../03-prompt-context/README.md)
- 下一步：[Agent 架构与工作流](../05-agent/README.md)
