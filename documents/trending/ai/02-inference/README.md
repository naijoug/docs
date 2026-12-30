---
title: 推理优化与部署
icon: server
index: false
dir:
  text: 推理优化与部署
  order: 2
---

大模型能生成高质量文本后，工程重心转向延迟、吞吐、显存与成本（2023–2026）。这一阶段覆盖 Prefill/Decode 与 KV Cache 机制、多模型路由成本估算，以及 Ollama / llama.cpp / vLLM 本地部署选型。

<!-- more -->

## 阅读顺序

1. [Prefill、KV Cache 与首字延迟](prefill-kv-cache.md) — 区分首字等待（TTFT）与生成阶段耗时，估算 KV 缓存占用。
2. [模型路由、延迟与有效回答成本](model-routing-cost.md) — 为什么单看每百万 Token 单价会误判真实成本，按有效通过率计算单位成本。
3. [2026 本地大模型部署实战](local-llm-deployment-2026.md) — 个人开发用 Ollama、轻量离线用 llama.cpp、服务化推理用 vLLM 的落地指南。

## 上下衔接

- 前置：[大模型基础与原理](../01-foundation/README.md)
- 下一步：[提示词与上下文工程](../03-prompt-context/README.md)
