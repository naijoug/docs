---
title: Agent Cron 接力点过期衰减卡
icon: hourglass-half

index: true
order: 114

---

# Agent Cron 接力点过期衰减卡

cron notebook 里的“下一段计划”不是永久授权。它只是上一轮在当时快照下做出的候选判断。下一轮启动后，如果工作区状态、dirty path、外部授权或目标价值发生变化，接力点必须先经过衰减判断，再决定继续、缩小、切换或停止。

<!-- more -->

## 什么时候需要衰减判断

遇到下面任一信号，先不要直接执行上一轮接力点：

- 目标 repo 从 clean 变成 dirty，且 dirty path 归属不明。
- 上一轮建议的是“继续检查/继续完善”，但没有下一条具体命令。
- 同一主题已经连续多轮只做文案或索引小修，没有新的验证信号。
- 接力点依赖外部样本、发布渠道、账号授权、客户反馈或生产数据。
- 本轮有更清晰、低风险、可验证的小任务可以提升资产质量。

衰减判断的目的不是否定上一轮，而是防止 agent 把旧上下文当成当前事实。

## 四档决策

| 决策 | 适用条件 | 本轮动作 | notebook 写法 |
| --- | --- | --- | --- |
| `Continue` | 目标 path 仍 clean，下一条命令明确，验证方式仍有效 | 继续上一轮小块 | 写清沿用的接力点和本轮 proof |
| `Narrow` | 目标仍有价值，但范围过大或验证不够近 | 缩成一个文件、一个检查或一个脚本 | 写清保留范围与暂不处理范围 |
| `Switch` | 目标被 unknown dirty path、外部授权或低收益阻断 | 切到 clean repo 或可复用资产 | 写清切换原因与回到原目标的条件 |
| `Stop` | 目标已经完成、重复，或缺少必要证据 | 不再延续该主题 | 写清停止条件和下一类候选 |

只要 `Boundary=0` 或 `Verification=0`，不要选择 `Continue`。能只读分诊时选 `Narrow`，完全依赖不可得证据时选 `Switch` 或 `Stop`。

## 5 分钟衰减模板

```text
Previous handoff: <上一轮后续接力原文的压缩版>
Fresh snapshot: <本轮 git status / 文件状态 / 授权状态摘要>
Still true: yes / partly / no
Boundary: 0 / 1
Verification: 0 / 1
Decision: Continue / Narrow / Switch / Stop
This run slice: <本轮实际执行的小块>
Return condition: <如果切换，回到原接力点需要什么证据>
```

这段模板适合直接写进 `summaries/hermes/YYYY-MM-DD.md` 的“规划与取舍”。它要回答的是：上一轮为什么不能直接支配本轮，以及本轮选择如何仍然服务长期资产。

## 快速判例

```text
Previous handoff: 继续检查 loom 的 tool policy 测试覆盖。
Fresh snapshot: loom/ 出现多文件 M 和 ??，启动前已有，归属 unknown。
Still true: partly
Boundary: 0
Verification: 1
Decision: Switch
This run slice: 新增 docs/documents/trending/ai/agent-cron-stale-handoff-decay.md 并接入目录。
Return condition: loom/ 回到 clean，或用户明确说明这些 dirty path 可由当前 agent 接管。
```

这个判例里，验证能力仍在，但边界为 0，所以不能继续工程改动。切换后的文档资产也必须有 proof，而不是只写一段解释。

## 与现有卡片的衔接

- 先用 [Agent Cron 下一块选择矩阵](agent-cron-next-slice-switchboard.md) 给候选任务打分。
- 遇到 dirty path 时，用 [Agent Cron 的脏工作区边界](agent-cron-dirty-worktree-boundary.md) 记录 owned / avoided path。
- 如果只是上一轮未提交任务，用 [Agent Cron 未提交接力路径分诊](agent-cron-uncommitted-continuation-triage.md) 判断是否能接手。
- 如果衰减后仍可继续，用 [Agent Cron 规划-执行-验证闭环](agent-cron-planning-execution-verification-loop.md) 收口到执行、验证和提交。

好的接力点会让下一轮更快开始；好的衰减判断会让下一轮知道什么时候不该开始。