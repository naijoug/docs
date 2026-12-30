---
title: Agent 架构与工作流
icon: robot
index: false
dir:
  text: Agent 架构与工作流
  order: 5
---

从对话问答走向多步执行，核心跃迁是结构化工具调用、状态持久化、安全边界与容器设计（2024–2026）。这一阶段覆盖单步工具执行边界、中断恢复、工作流设计、Agent 开发生态及 Harness 选型。

<!-- more -->

## 阅读顺序

1. [结构化输出与工具调用的执行边界](structured-tool-calls.md) — 区分格式合法与副作用安全，避免模型盲目触发写操作。
2. [Agent 的任务状态与中断恢复](agent-state-recovery.md) — 进程退出或网络中断后，如何幂等恢复并先核对外部结果。
3. [Agent 工作流设计](agent-workflow.md) — 用行为契约、最小改动与验证账本管理多步执行。
4. [2026 AI Agent 开发入门指南](agent-development-2026.md) — 从单 Agent 闭环、MCP 工具协议到护栏与评测的 0–1 路线。
5. [Agent harness 选型卡：先选容器再选模型](agent-harness-selection-over-model.md) — 为什么可验证性、权限闸门和资产挂载比单看模型榜单更关键。

## 上下衔接

- 前置：[RAG 检索增强与评测](../04-rag-eval/README.md)
- 下一步：[Agentic Coding 与验证](../06-agentic-coding/README.md)
