---
title: Agentic Coding 与验证
icon: code
index: false
dir:
  text: Agentic Coding 与验证
  order: 6
---

2025–2026 年最先实现规模化落地的 Agent 场景是软件工程本身。这一阶段聚焦于如何管理编码代理的完整交付闭环：小步修改、验证优先、先写人类假设、用失败输出校正计划，以及规范的 AI PR 审查入口。

<!-- more -->

## 阅读顺序

1. [2026 Agentic Coding 实战最佳实践](agentic-coding-2026.md) — 覆盖编辑器内 AI、终端 Agent 与异步 PR Agent 的工作流和边界。
2. [AI 编程验证优先工作流](verification-first-ai-coding.md) — 动手前先定义核心风险与最小验证命令，而不是事后口头宣称“已测试”。
3. [AI 编程中的假设-验证教程](human-hypothesis-validation-ai-coding.md) — 先写可证伪的人类假设，再让代理执行最小改动并用输出更新判断。
4. [失败输出驱动的 AI 编程练习样例](failure-output-driven-ai-coding-drill.md) — 在临时目录动手复现断链与片段错配两类错误并验证修复。
5. [AI 生成 PR 的最小审查入口](ai-generated-pr-review-entry.md) — 用归属边界、验证证据和 `Continue / Narrow / Stop` 接住 AI 提交。

## 上下衔接

- 前置：[Agent 架构与工作流](../05-agent/README.md)
- 下一步：[行业全景与面试](../07-landscape/README.md)
