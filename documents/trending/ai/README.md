---
title: 人工智能
icon: robot
index: false
---

按 AI 行业从底层模型到工程落地的演进脉络，系统整理 **27 篇**核心知识与实战文章，覆盖七个阶段：大模型基础原理 → 推理优化与部署 → 提示词与上下文工程 → RAG 检索增强与评测 → Agent 架构与工作流 → Agentic Coding 与验证 → 行业全景与面试。

<!-- more -->

## 行业演进路线

```text
01 大模型基础原理 (2017–2023)
  Token · Embedding · Attention · Pretraining & Sampling
        ↓
02 推理优化与部署 (2023–2026)
  Prefill / KV Cache · 模型路由成本 · 本地部署 (Ollama / llama.cpp / vLLM)
        ↓
03 提示词与上下文工程 (2023–2026)
  任务契约 · Context Engineering · AGENTS.md
        ↓
04 RAG 检索增强与评测 (2023–2026)
  分块与索引 · 混合检索与重排 · 错误归因评测 · 离线实验
        ↓
05 Agent 架构与工作流 (2024–2026)
  结构化工具调用 · 状态恢复 · 工作流与 MCP · Harness 选型
        ↓
06 Agentic Coding 与验证 (2025–2026)
  编码代理工作流 · 验证优先 · 假设-验证 · 失败输出练习 · PR 审查入口
        ↓
07 行业全景与面试 (2026)
  AI 工具全景图 · 个人效率系统 · Agent 工程面试 40 题
```

| 阶段 | 时间线索 | 核心问题 | 入口 |
| --- | --- | --- | --- |
| 01 大模型基础与原理 | 2017–2023 | 文本如何变成 Token 与向量，注意力与采样如何工作？ | [进入阶段](01-foundation/README.md) |
| 02 推理优化与部署 | 2023–2026 | 首字延迟、KV Cache、成本路由与本地部署如何取舍？ | [进入阶段](02-inference/README.md) |
| 03 提示词与上下文工程 | 2023–2026 | 如何从单句 Prompt 升级为可复用的任务环境？ | [进入阶段](03-prompt-context/README.md) |
| 04 RAG 检索增强与评测 | 2023–2026 | 如何接入私有知识，并定位检索与生成的真实错因？ | [进入阶段](04-rag-eval/README.md) |
| 05 Agent 架构与工作流 | 2024–2026 | 如何安全地调用工具、恢复中断并选择运行容器？ | [进入阶段](05-agent/README.md) |
| 06 Agentic Coding 与验证 | 2025–2026 | 如何让编码代理小步交付并留下可复核证据？ | [进入阶段](06-agentic-coding/README.md) |
| 07 行业全景与面试 | 2026 | 工具生态如何分工？如何系统复盘与准备工程面试？ | [进入阶段](07-landscape/README.md) |

## catalog

### 01 大模型基础与原理

- [Token、分词与上下文预算](01-foundation/token-context-budget.md)
- [Embedding 与相似度检索](01-foundation/embedding-similarity.md)
- [Transformer 与自注意力的计算过程](01-foundation/attention-transformer.md)
- [下一词元训练与生成采样](01-foundation/training-and-sampling.md)

### 02 推理优化与部署

- [Prefill、KV Cache 与首字延迟](02-inference/prefill-kv-cache.md)
- [模型路由、延迟与有效回答成本](02-inference/model-routing-cost.md)
- [2026 本地大模型部署实战](02-inference/local-llm-deployment-2026.md)

### 03 提示词与上下文工程

- [2026 提示词工程高级技巧](03-prompt-context/advanced-prompt-engineering-2026.md)
- [AI 编程上下文工程实战指南](03-prompt-context/context-engineering-for-ai-coding.md)

### 04 RAG 检索增强与评测

- [RAG 分块、引用与索引更新](04-rag-eval/rag-chunking.md)
- [关键词、向量召回与重排](04-rag-eval/hybrid-retrieval.md)
- [AI 问答评测与错误归因](04-rag-eval/answer-evaluation.md)
- [离线检索实验 · 资料找对了，回答为何还会错](04-rag-eval/offline-rag-lab.md)

### 05 Agent 架构与工作流

- [结构化输出与工具调用的执行边界](05-agent/structured-tool-calls.md)
- [Agent 的任务状态与中断恢复](05-agent/agent-state-recovery.md)
- [Agent 工作流设计](05-agent/agent-workflow.md)
- [2026 AI Agent 开发入门指南](05-agent/agent-development-2026.md)
- [Agent harness 选型卡：先选容器再选模型](05-agent/agent-harness-selection-over-model.md)

### 06 Agentic Coding 与验证

- [2026 Agentic Coding 实战最佳实践](06-agentic-coding/agentic-coding-2026.md)
- [AI 编程验证优先工作流](06-agentic-coding/verification-first-ai-coding.md)
- [AI 编程中的假设-验证教程](06-agentic-coding/human-hypothesis-validation-ai-coding.md)
- [失败输出驱动的 AI 编程练习样例](06-agentic-coding/failure-output-driven-ai-coding-drill.md)
- [AI 生成 PR 的最小审查入口](06-agentic-coding/ai-generated-pr-review-entry.md)

### 07 行业全景与面试

- [2026 AI 工具全景图](07-landscape/ai-tools-landscape-2026.md)
- [2026 AI Agent 个人效率系统实战指南](07-landscape/ai-agent-productivity-system-2026.md)
- [Agent 工程面试 40 题](07-landscape/agent-interview-questions.md)
- [Agent 面试题来源与核查说明](07-landscape/agent-interview-sources.md)

### 延伸资源

- [AI Awesome 工具与项目清单](../../awesome/ai/README.md)
- [AI 综合资源](../../awesome/ai/resources.md)

## 从团队资料库开始练习

- **只有 20 分钟**：运行[离线检索实验](04-rag-eval/offline-rag-lab.md)，用同一个问题重现证据缺失、回答遗漏和结论错误。
- **想理解生成过程**：先手算[自注意力权重](01-foundation/attention-transformer.md)，再改变[采样温度](01-foundation/training-and-sampling.md)，最后把输入长度翻倍估算 [KV 缓存增量](02-inference/prefill-kv-cache.md)。
- **想练 AI 编程审查**：先动手跑[失败输出练习](06-agentic-coding/failure-output-driven-ai-coding-drill.md)，再用[PR 最小审查入口](06-agentic-coding/ai-generated-pr-review-entry.md)记录归属边界、验证结果与 `Continue / Narrow / Stop`。
- **准备做完整功能**：从[上传资料](../../backend/service/resumable-upload.md)到[流式回答](../../backend/service/chat-stream.md)，模拟文档换版、成员退出和回答断线，再用 [Agent 面试题](07-landscape/agent-interview-questions.md)第 29 至 37 题复盘。

## concept

| abbr | full | description |
| --- | --- | --- |
| `NLP` | Natural Language Processing | 自然语言处理 |
| `LLMs` | Large Language Models | 大语言模型 |
| `GLM` | General Language Model | 通用语言模型 |
| `LoRA` | Low-Rank Adaptation of Large Language Models | 大语言模型的低秩适配 |
| `BERT` | Bidirectional Encoder Representations from Transformers | 基于大规模无监督预训练的双向表示法 |
| `GPT` | Generative Pre-trained Transformer | 生成式预训练语言模型 |
| `LLaMA` | Large Language Model Meta AI | Meta 开源大语言模型系列 |
| `RNN` | Recurrent Neural Network | 循环神经网络 |
| `CNN` | Convolutional Neural Network | 卷积神经网络 |
| `ELMo` | Embeddings from Language Models | 上下文相关的词表示 |
| `SA` | Self-Attention | 自注意力机制 |
| `F-FNN` | Feed-Forward Neural Networks | 前向神经网络 |
| `RC` | Residual Connection | 残差连接 |
| `MLM` | Masked Language Model | 掩码语言模型 |
| `NSP` | Next Sentence Prediction | 下一句预测 |
| `POS` | Part of Speech | 词性 |
| `TF` | Term Frequency | 词频 |
| `SW` | Stop Words | 停用词 |
| `IDF` | Inverse Document Frequency | 逆文档频率 |
| `FT` | Fine Tuning | 微调 |

## `TensorFlow` vs `PyTorch` vs `Jax`

- [TensorFlow](https://github.com/tensorflow/tensorflow)
    > An Open Source Machine Learning Framework for Everyone
- [PyTorch](https://github.com/pytorch/pytorch)
    > Tensors and Dynamic neural networks in Python with strong GPU acceleration
- [Jax](https://github.com/google/jax)
    > Composable transformations of Python+NumPy programs: differentiate, vectorize, JIT to GPU/TPU, and more

## `Transformer` vs `RNN` vs `CNN`

| 架构 | 信息如何传递 | 理解模型时可以问什么 |
| --- | --- | --- |
| Transformer | 注意力在可见位置间组合信息，配合前馈网络等模块 | 哪些位置彼此可见？上下文变长要保存哪些状态？ |
| RNN | 按序更新隐藏状态，后一步使用前一步的结果 | 很早的输入如何影响最后一步？ |
| CNN | 卷积核在局部范围共享权重，堆叠后扩大感受野 | 需要多少层才能覆盖目标范围？ |

用[三个位置的自注意力计算](01-foundation/attention-transformer.md)观察键和值的不同作用，再读[下一词元预测](01-foundation/training-and-sampling.md)。
